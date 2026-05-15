import * as SysLogModel from '../models/syslogModel.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

export const getAll = asyncHandler(async (req, res) => {
  const { limit, offset } = req.query;
  const result = await SysLogModel.getAllLogs(limit || 100, offset || 0);
  res.json(result);
});

export const getByUser = asyncHandler(async (req, res) => {
  const data = await SysLogModel.getLogsByUser(req.params.iduser);
  res.json(data);
});

export const getByTable = asyncHandler(async (req, res) => {
  const data = await SysLogModel.getLogsByTable(req.params.table);
  res.json(data);
});
