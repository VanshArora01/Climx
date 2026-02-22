const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);

async function run() {
    try {
        console.log('Connecting to a single member to find replica set name...');
        await client.connect();
        const isMaster = await client.db('admin').command({ isMaster: 1 });
        console.log('Replica Set Name:', isMaster.setName);
        console.log('All Members:', isMaster.hosts);
    } catch (err) {
        console.error('Failed:', err);
    } finally {
        await client.close();
    }
}

run();
