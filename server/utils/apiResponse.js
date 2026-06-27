'use strict';

const sendResponse = (res, statusCode, data) => {
  return res.status(statusCode).json({
    success: statusCode < 400,
    ...data,
  });
};

const sendSuccess = (res, data, message = 'Success', statusCode = 200) => {
  return sendResponse(res, statusCode, { message, data });
};

const sendPaginated = (res, data, pagination, message = 'Success') => {
  return sendResponse(res, 200, { message, data, pagination });
};

const sendError = (res, message, statusCode = 500) => {
  return sendResponse(res, statusCode, { message });
};

const getPagination = (page, limit, total) => ({
  page: parseInt(page),
  limit: parseInt(limit),
  total,
  pages: Math.ceil(total / limit),
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
});

module.exports = { sendSuccess, sendPaginated, sendError, getPagination };
