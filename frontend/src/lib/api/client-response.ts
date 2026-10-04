type ApiResponse = {
  success?: boolean;
  message?: string;
};

export async function assertApiSuccess(response: Response): Promise<void> {
  const result = (await response
    .json()
    .catch(() => null)) as ApiResponse | null;

  if (!response.ok || !result?.success) {
    throw new Error(
      result?.message ?? `La requête a échoué (HTTP ${response.status}).`,
    );
  }
}
