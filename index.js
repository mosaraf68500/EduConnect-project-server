const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 5000;
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();

// middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.BD_USER}:${process.env.DB_PASS}@cluster0.nobizgo.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();
    const TutorialsCollection = client.db("Tutorials").collection("Tutorial");

    // post request
    app.post("/tutorials", async (req, res) => {
      const NewTutoral = req.body;
      const result = await TutorialsCollection.insertOne(NewTutoral);
      res.send(result);
    });


    // get request all data
    app.get("/tutorials", async (req, res) => {
      const result = await TutorialsCollection.find().toArray();
      res.send(result);
    });


    // get request by id
    app.get("/tutorials/:id", async (req, res) => {
      const id = req.params.id;

      const query = { _id: new ObjectId(id) };
      const result = await TutorialsCollection.findOne(query);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`EduConnect Project running on port ${port}`);
});
