import axios, { AxiosError } from "axios";
import type { GenerateCommitRequest, GenerateCommitResponse, ApiErrorResponse } from "./types";
import { parseApiError } from "./types";

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001",
    headers: {
        "Content-Type": "application/json",
    },
});

export class ApiError extends Error {
    constructor(message: string, public statusCode?: number) {
        super(message);
        this.name = "ApiError";
    }
}

export async function generateCommit(
    request: GenerateCommitRequest
): Promise<GenerateCommitResponse> {
    try {
        const response = await api.post<GenerateCommitResponse>(
            "/api/commits/generate",
            request
        );
        return response.data;
    } catch (error) {
        if (error instanceof AxiosError && error.response?.data) {
            const apiError = error.response.data as ApiErrorResponse;
            throw new ApiError(parseApiError(apiError), error.response.status);
        }
        throw new ApiError("Network error. Please try again.");
    }
}
