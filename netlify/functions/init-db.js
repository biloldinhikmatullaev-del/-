const { mockProducts } = require('./mock-data');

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
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    if (!isLive) {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          message: "Firebase is not configured or using placeholders. Database seeding is bypassed.",
          live: false
        })
      };
    }

    console.log(`Starting seeding Firestore database for project: ${projectId}`);
    let successCount = 0;
    let failCount = 0;

    for (const prod of mockProducts) {
      const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/products?documentId=${prod.id}`;
      
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fields: toFirestoreFields(prod)
          })
        });

        if (response.ok) {
          successCount++;
        } else {
          // Если документ уже существует, REST API может вернуть ошибку. Попробуем обновить через PATCH (инкапсулируем ошибку)
          const errorText = await response.text();
          if (errorText.includes("ALREADY_EXISTS")) {
            // Перезапишем через PATCH
            const patchUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/products/${prod.id}`;
            const patchResponse = await fetch(patchUrl, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                fields: toFirestoreFields(prod)
              })
            });
            if (patchResponse.ok) {
              successCount++;
            } else {
              failCount++;
            }
          } else {
            failCount++;
          }
        }
      } catch (err) {
        failCount++;
      }
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        message: "Database seeding process completed.",
        projectId,
        totalProducts: mockProducts.length,
        insertedOrUpdated: successCount,
        failed: failCount,
        live: true
      })
    };

  } catch (error) {
    console.error("Error in init-db function:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
