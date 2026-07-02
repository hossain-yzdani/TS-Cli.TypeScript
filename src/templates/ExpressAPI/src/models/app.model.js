import mongoose from "mongoose";

const appSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Full name is required"],
    trim: true,
  }
});

const App = mongoose.model("App", appSchema);
export default App;