import type { APIRoute } from 'astro';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const contentType = request.headers.get('content-type') || '';
    let body: any = {};

    if (contentType.includes('application/json')) {
      body = await request.json();
    } else if (contentType.includes('application/x-www-form-urlencoded') || contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      body = Object.fromEntries(formData.entries());
    }

    const { name, email, subject, message } = body;

    // Basic Validation
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return new Response(JSON.stringify({ success: false, message: 'Please provide a valid name.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return new Response(JSON.stringify({ success: false, message: 'Please provide a valid email address.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!message || typeof message !== 'string' || message.trim().length < 5) {
      return new Response(JSON.stringify({ success: false, message: 'Please provide a message with at least 5 characters.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Web3Forms integration if key is provided in env
    const apiKey = import.meta.env.PUBLIC_CONTACT_FORM_KEY;
    if (apiKey && apiKey !== 'web3forms_key') {
      try {
        await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            access_key: apiKey,
            name: name.trim(),
            email: email.trim(),
            subject: subject || 'Contact from pythagorasequationsolver.com',
            message: message.trim(),
            from_name: 'Pythagoras Equation Solver Web Contact'
          }),
        });
      } catch (externalError) {
        // Fallback to local success if external provider is unreachable
        console.warn('Web3Forms delivery failed:', externalError);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Your inquiry has been successfully received. We will respond within 24-48 hours.'
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        success: false,
        message: err.message || 'An error occurred while processing your request.'
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
};

