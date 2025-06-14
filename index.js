const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 5000;
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();
const admin = require("firebase-admin");
const jwt = require("jsonwebtoken");
const serviceAccount = require("./firebase-private-key.json");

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

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

// verify the firebase token
const verifyFireBaseToken = async (req, res, next) => {
  const AuthHeader = req.headers?.authorization;
  console.log(AuthHeader);
  if (!AuthHeader || !AuthHeader.startsWith("Bearer ")) {
    return res.status(401).send({ message: "unauthorized access" });
  }
  const token = AuthHeader.split(" ")[1];
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    console.log("docoded token", decoded);
    req.decoded = decoded;
    next();
  } catch (error) {
    return res.status(401).send({ message: "unauthorized access" });
  }
};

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

    // get request by token data
    app.get("/tutorials", verifyFireBaseToken, async (req, res) => {
      const email = req.query.email;
      let query={};

      if (email !== req.decoded.email) {
        return res.status(403).send({ message: "forbidden access" });
      }

      if (email) {
        query = { email: email };
      }

      const result = await TutorialsCollection.find(query).toArray();
      res.send(result);
    });

    // get request by find all data

    app.get("/find-all-tutorials", async (req, res) => {
      const { searchParams } = req.query;
      let query = {};
      if (searchParams) {
        query = { language: { $regex: searchParams, $options: "i" } };
      }

      const cursor = TutorialsCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    // get request by id
    app.get("/tutorials/:id", async (req, res) => {
      const id = req.params.id;

      const query = { _id: new ObjectId(id) };
      const result = await TutorialsCollection.findOne(query);
      res.send(result);
    });






    // update operation

    app.put("/tutorials/:id", async (req, res) => {
      const id = req.params.id;
      const updateTutorials = req.body;
      const filter = { _id: new ObjectId(id) };
      const option = { upsert: true };
      const updateDocs = {
        $set: updateTutorials,
      };
      const result = await TutorialsCollection.updateOne(
        filter,
        updateDocs,
        option
      );
      res.send(result);
    });




      // delete operation

    app.delete("/tutorials/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await TutorialsCollection.deleteOne(query);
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
