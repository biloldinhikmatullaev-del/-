const { mockProducts } = require('./mock-data');

// Парсер полей Firestore REST API
function parseFirestoreFields(fields) {
  const obj = {};
  if (!fields) return obj;
  for (const [key, value] of Object.entries(fields)) {
    if ('stringValue' in value) obj[key] = value.stringValue;
    else if ('doubleValue' in value) obj[key] = Number(value.doubleValue);
    else if ('integerValue' in value) obj[key] = Number(value.integerValue);
    else if ('booleanValue' in value) obj[key] = value.booleanValue;
  }
  return obj;
}

// Форматирование объекта для записи в Firestore REST API
function toFirestoreFields(obj) {
  const fields = {};
  for (const [key, val] of Object.entries(obj)) {
    if (typeof val === 'string') {
      fields[key] = { stringValue: val };
    } else if (typeof val === 'number') {
      fields[key] = { doubleValue: val };
    } else if (typeof val === 'boolean') {
      fields[key] = { booleanValue: val };
    }
  }
  return fields;
}

exports.handler = async (event, context) => {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const isLive = projectId && !projectId.includes('YOUR_PROJECT_ID');
  
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    if (event.httpMethod === 'GET') {
      if (isLive) {
        // Запрос к Firestore через REST API
        const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/products`;
        const res = await fetch(url);
        
        if (res.ok) {
          const data = await res.json();
          if (data.documents && data.documents.length > 0) {
            const products = data.documents.map(doc => {
              const fields = parseFirestoreFields(doc.fields);
              return {
                id: doc.name.split('/').pop(),
                ...fields
              };
            });
            return {
              statusCode: 200,
              headers,
              body: JSON.stringify(products)
            };
          }
        }
      }
      
      // Возвращаем мок-товары, если база пустая или оффлайн-режим
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(mockProducts)
      };
    }

    if (event.httpMethod === 'POST') {
      const productData = JSON.parse(event.body);
      
      if (isLive) {
        const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/products?documentId=${productData.id}`;
        
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fields: toFirestoreFields(productData)
          })
        });

        if (response.ok) {
          const doc = await response.json();
          const savedProduct = {
            id: doc.name.split('/').pop(),
            ...parseFirestoreFields(doc.fields)
          };
          return {
            statusCode: 201,
            headers,
            body: JSON.stringify(savedProduct)
          };
        } else {
          console.error("Firestore REST API POST error:", await response.text());
        }
      }

      // Возвращаем присланный товар (симуляция)
      return {
        statusCode: 201,
        headers,
        body: JSON.stringify(productData)
      };
    }

    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method Not Allowed' })
    };

  } catch (error) {
    console.error("Error in products function:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
