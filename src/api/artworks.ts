import axios from 'axios';
import type { ArtworksResponse } from '../types/artwork';

// Function to get artworks from API
export const getArtworks = async (page: number): Promise<ArtworksResponse> => {
  try {
    const response = await axios.get(`https://api.artic.edu/api/v1/artworks?page=${page}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching artworks:', error);
    throw error;
  }
}; 