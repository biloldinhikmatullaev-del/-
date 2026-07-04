// Парсер полей Firestore REST API
function toFirestoreFields(obj) {
  const fields = {};
  for (const [key, val] of Object.entries(obj)) {
    if (typeof val === 'string') {
      fields[key] = { stringValue: val };
    } else if (typeof val === 'number') {
      fields[key] = { doubleValue: val };
    } else if (typeof val === 'boolean') {
      fields[key] = { booleanValue: val };
    } else if (Array.isArray(val)) {
      // Массивы форматируем в строку JSON для простоты REST API
      fields[key] = { stringValue: JSON.stringify(val) };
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
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method Not Allowed' })
    };
  }

  try {
    const orderData = JSON.parse(event.body);
    orderData.createdAt = new Date().toISOString();

    if (isLive) {
      // Сохраняем заказ в коллекцию 'orders' через REST API
      const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/orders?documentId=${orderData.orderId}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: toFirestoreFields(orderData)
        })
      });

      if (response.ok) {
        return {
          statusCode: 201,
          headers,
          body: JSON.stringify({ success: true, orderId: orderData.orderId, live: true })
        };
      } else {
        console.error("Firestore REST API Order POST error:", await response.text());
      }
    }

    // Симуляция успешного сохранения
    return {
      statusCode: 201,
      headers,
      body: JSON.stringify({ success: true, orderId: orderData.orderId, live: false })
    };

  } catch (error) {
    console.error("Error in checkout function:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
