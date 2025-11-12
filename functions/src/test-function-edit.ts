export default async function handler(req: Request) {
  // Your function code here
  const data = await req.json();
  
  return new Response(
    JSON.stringify({ success: true, data }),
    { headers: { 'Content-Type': 'application/json' } }
  );
}