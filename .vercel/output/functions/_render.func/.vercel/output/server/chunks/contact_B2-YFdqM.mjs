import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
// src/pages/api/contact.ts
var contact_exports = /* @__PURE__ */ __exportAll({
	POST: () => POST,
	prerender: () => false
});
var POST = async ({ request }) => {
	try {
		const contentType = request.headers.get("content-type") || "";
		let body = {};
		if (contentType.includes("application/json")) body = await request.json();
		else if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
			const formData = await request.formData();
			body = Object.fromEntries(formData.entries());
		}
		const { name, email, subject, message } = body;
		if (!name || typeof name !== "string" || name.trim().length < 2) return new Response(JSON.stringify({
			success: false,
			message: "Please provide a valid name."
		}), {
			status: 400,
			headers: { "Content-Type": "application/json" }
		});
		if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return new Response(JSON.stringify({
			success: false,
			message: "Please provide a valid email address."
		}), {
			status: 400,
			headers: { "Content-Type": "application/json" }
		});
		if (!message || typeof message !== "string" || message.trim().length < 5) return new Response(JSON.stringify({
			success: false,
			message: "Please provide a message with at least 5 characters."
		}), {
			status: 400,
			headers: { "Content-Type": "application/json" }
		});
		return new Response(JSON.stringify({
			success: true,
			message: "Your inquiry has been successfully received. We will respond within 24-48 hours."
		}), {
			status: 200,
			headers: { "Content-Type": "application/json" }
		});
	} catch (err) {
		return new Response(JSON.stringify({
			success: false,
			message: err.message || "An error occurred while processing your request."
		}), {
			status: 500,
			headers: { "Content-Type": "application/json" }
		});
	}
};
// \0virtual:astro:page:src/pages/api/contact@_@ts
var page = () => contact_exports;
export { page };
