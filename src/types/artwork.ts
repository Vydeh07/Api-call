// Simple interface for artwork data
export interface Artwork {
  id: number;
  title: string;
  place_of_origin: string;
  artist_display: string;
  inscriptions: string;
  date_start: number;
  date_end: number;
}

// Interface for the API response
export interface ArtworksResponse {
  data: Artwork[];
  pagination: {
    total: number;
    total_pages: number;
    current_page: number;
    limit: number;
  };
} 