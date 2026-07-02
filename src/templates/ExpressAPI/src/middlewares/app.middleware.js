export const appMiddleware = (req, res, next) => {
  console.log('request chached...');
  next();
}