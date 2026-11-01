// Check the application and its database without requiring curl in the runtime image.
fetch('http://127.0.0.1:3000/api/products?limit=1', {
  signal: AbortSignal.timeout(8000),
}).then((response) => {
  if (response.status !== 200) process.exit(1)
}).catch(() => process.exit(1))
