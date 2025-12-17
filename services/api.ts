import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 8000,
});

export const fetchPosts = async (page = 1, limit = 10) => {
  const response = await apiClient.get('/posts', {
    params: {
      _page: page,
      _limit: limit,
    },
  });
  return response.data;
};
