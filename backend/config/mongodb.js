import mongoose from "mongoose";

const normalizeMongoUri = (rawUri) => {
  if (!rawUri || typeof rawUri !== "string") return "";
  let uri = rawUri.trim();
  if (
    (uri.startsWith('"') && uri.endsWith('"')) ||
    (uri.startsWith("'") && uri.endsWith("'"))
  ) {
    uri = uri.slice(1, -1).trim();
  }
  return uri;
};

const connectDB = async () => {
  const rawUri = process.env.MONGODB_URI;
  const mongoUri = normalizeMongoUri(rawUri);

  if (!mongoUri) {
    throw new Error(
      "MONGODB_URI is not set in environment variables (check Vercel Project Settings -> Environment Variables and redeploy)."
    );
  }

  if (!mongoUri.startsWith("mongodb://") && !mongoUri.startsWith("mongodb+srv://")) {
    throw new Error(
      `Invalid MONGODB_URI format (length=${mongoUri.length}, hasSchemeSeparator=${mongoUri.includes("://")}, rawStartsWithQuote=${/^["']/.test(rawUri.trim())}). Expected it to start with "mongodb://" or "mongodb+srv://".`
    );
  }

  const queryIndex = mongoUri.indexOf("?");
  const base = (queryIndex === -1 ? mongoUri : mongoUri.slice(0, queryIndex)).replace(/\/+$/, "");
  const query = queryIndex === -1 ? "" : mongoUri.slice(queryIndex);
  const schemeEnd = base.indexOf("://") + 3;
  const hasDbPath = base.indexOf("/", schemeEnd) !== -1;
  const connectionString = hasDbPath ? `${base}${query}` : `${base}/prescripto${query}`;

  mongoose.connection.on("connected", () => console.log("Database Connected"));
  await mongoose.connect(connectionString);
};

export default connectDB;

// Do not use '@' symbol in your databse user's password else it will show an error.