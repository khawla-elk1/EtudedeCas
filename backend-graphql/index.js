const { ApolloServer } = require('@apollo/server');
const { startStandaloneServer } = require('@apollo/server/standalone');
const { readFileSync } = require('fs');
const { Pool } = require('pg');

const pool = new Pool({
  user: 'user',
  host: 'localhost',
  database: 'hotel_db',
  password: 'password',
  port: 5432,
});

const typeDefs = readFileSync('./schema.graphql', { encoding: 'utf-8' });

const resolvers = {
  Query: {
    reservations: async () => {
      const res = await pool.query('SELECT * FROM reservation');
      return res.rows;
    },
    reservation: async (_, { id }) => {
      const res = await pool.query('SELECT * FROM reservation WHERE id = $1', [id]);
      return res.rows[0];
    },
  },
  Reservation: {
    client: async (parent) => {
      const res = await pool.query('SELECT * FROM client WHERE id = $1', [parent.client_id]);
      return res.rows[0];
    },
    chambre: async (parent) => {
      const res = await pool.query('SELECT * FROM chambre WHERE id = $1', [parent.chambre_id]);
      return res.rows[0];
    },
  },
  Mutation: {
    createReservation: async (_, args) => {
      const { clientId, chambreId, dateDebut, dateFin, preferences } = args;
      const res = await pool.query(
        'INSERT INTO reservation (client_id, chambre_id, date_debut, date_fin, preferences) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [clientId, chambreId, dateDebut, dateFin, preferences]
      );
      return res.rows[0];
    },
    // Update and Delete can be added similarly
  }
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

async function start() {
  const { url } = await startStandaloneServer(server, {
    listen: { port: 4000 },
  });
  console.log(`🚀  Server ready at: ${url}`);
}

start();
