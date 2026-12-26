
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

// Reusable API error
export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

// Generic API request function
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  const contentType = response.headers.get("content-type");

  const data = contentType?.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "detail" in data
        ? String(data.detail)
        : `Request failed with status ${response.status}`;

    throw new ApiError(message, response.status, data);
  }

  return data as T;
}

// Authentication
export const authApi = {
  // Register a new user
  register: <T>(payload: {
    username: string;
    email: string;
    password: string;
  }) =>
    request<T>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Login and receive JWT token
  login: (payload: {
    email: string;
    password: string;
  }) => {
    const formData = new URLSearchParams();

    formData.append("username", payload.email);
    formData.append("password", payload.password);

    return request<{
      access_token: string;
      token_type: string;
    }>("/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
    });
  },
};

// Documents
export const documentApi = {
  // Upload a document
  upload: <T>(file: File, token: string) => {
    const formData = new FormData();
    formData.append("file", file);

    return request<T>("/documents/upload", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
  },

  // Get all documents
  getAll: <T>(token: string) =>
    request<T>("/documents/", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
};

// Chat
export const chatApi = {
  // Send a message to AI
  sendMessage: <T>(
    message: string,
    token: string,
    documentId?: number
  ) =>
    request<T>("/chat/", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        message,
        document_id: documentId,
      }),
    }),
};
