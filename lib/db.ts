
// src/data/db.ts
import oracledb from 'oracledb';
import databaseConfig from '@/data/dbconfig';

declare global {
    var dbconnection: oracledb.Connection;
}

// Ensure Oracle client is initialized
if (process.env.NODE_ENV !== 'production') {
    if (!globalThis.dbconnection) {
    }
}

// Function to establish a new connection
const createNewConnection = async (): Promise<oracledb.Connection> => {
    // Initialize Oracle client if not already done
    oracledb.initOracleClient({ libDir: "" });

    const connection = await oracledb.getConnection(databaseConfig);
    if (process.env.NODE_ENV !== 'production') {
        globalThis.dbconnection = connection; // Cache connection in global variable
    }
    return connection;
};

// Initialize or get existing database connection
export const getDbConnection = async () => {
    if (globalThis.dbconnection) {
        try {
            await globalThis.dbconnection.ping(); // Check connection health
            return globalThis.dbconnection;
        } catch (err) {
            console.error('Existing connection is not healthy, reconnecting...', err);
            // Create a new connection if none exists or the existing one is invalid
            await closeDbConnection();
            return await createNewConnection();
        }
    }

    // Initialize Oracle client if not already done
    oracledb.initOracleClient({ libDir: "" });

    const connection = await oracledb.getConnection(databaseConfig);
    if (process.env.NODE_ENV !== 'production') {
        globalThis.dbconnection = connection; // Cache connection in global variable
    }
    return connection;
};

// Ensure to handle cleanup and disconnection properly
export const closeDbConnection = async () => {
    if (globalThis.dbconnection) {
        try {
            await globalThis.dbconnection.close();
        } catch (err) {
            console.error('Error closing database connection:', err);
        } finally {

        }
    }
};

/* ... oracle.BIND_OUT = 3003 ...*/
/* ... oracle.BIND_IN = 3001 ...*/
/* ... oracle.STRING = 2001 ...*/
/* ... oracle.OBJECT = 4002 ...*/
/* ... oracle.DATE = 2014 ... */
/* ... oracle.NUMBER = 2010 ... */
/* ... oracle.BLOB = 2019 ... */