const { ApolloServer } = require('apollo-server');
const fs = require('fs');
const path = require('path');

const typeDefs = fs.readFileSync(path.join(__dirname, 'src/schema/index.graphql'), 'utf8');
const resolvers = require('./src/resolvers/index');

const server = new ApolloServer({
  typeDefs,
  resolvers,
  introspection: true,
  playground: true,
});

async function startServer() {
  try {
    const { url } = await server.listen({ port: 4000 });
    console.log(`Server live at ${url}`);
  } catch (err) {
    console.error('Server failed to start:', err);
  }
}

startServer();