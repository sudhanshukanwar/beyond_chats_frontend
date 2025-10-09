import { api } from '../api';

export const pdfApi = api.injectEndpoints({
  endpoints: (build) => ({
    getAllPDFs: build.query({
      query: () => ({ url: '/pdfs/all' }),
      providesTags: ['PDF'],
    }),
    getMyPDFs: build.query({
      query: () => ({ url: '/pdfs/my-pdfs' }),
      providesTags: ['PDF'],
    }),
    getPDF: build.query({
      query: (id) => ({ url: `/pdfs/${id}` }),
      providesTags: (result, error, id) => [{ type: 'PDF', id }],
    }),
    getPDFFile: build.query({
      query: (id) => ({ url: `/pdfs/${id}/file`, responseHandler: (res) => res.blob() }),
    }),
    uploadPDF: build.mutation({
      query: (file) => {
        const formData = new FormData();
        formData.append('pdf', file);
        return { url: '/pdfs/upload', method: 'POST', body: formData };
      },
      invalidatesTags: ['PDF'],
    }),
    deletePDF: build.mutation({
      query: (id) => ({ url: `/pdfs/${id}`, method: 'DELETE' }),
      invalidatesTags: ['PDF'],
    }),
  }),
});

export const { useGetAllPDFsQuery, useGetMyPDFsQuery, useGetPDFQuery, useGetPDFFileQuery, useLazyGetPDFFileQuery, useUploadPDFMutation, useDeletePDFMutation } = pdfApi;


