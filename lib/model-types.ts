export type ModelProfileDto = {
  id: string;
  name: string;
  source: string;
  gender: string | null;
  heightCm: number | null;
  weightKg: number | null;
  bodyShape: string | null;
  note: string | null;
  prompt: string | null;
  imageUrl: string;
  driveFileId: string | null;
  createdAt: string;
  updatedAt: string;
};
