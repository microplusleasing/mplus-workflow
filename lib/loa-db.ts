
// src/data/db.ts
import oracledb from 'oracledb';
import databaseConfig from '@/data/dbconfig';
import loa_databaseConfig from '@/data/loa_dbconfig';

declare global {
    var loa_dbconnection: oracledb.Connection;
}

// Ensure Oracle client is initialized
if (process.env.NODE_ENV !== 'production') {
    if (!globalThis.loa_dbconnection) {
    }
}

type Result = {
    success: true;
    data: oracledb.Connection
}

type Failure = {
    success: false;
    error: string;
}

type ResultOrError = Result | Failure;

// Function to establish a new connection
const createNewConnection = async (): Promise<oracledb.Connection> => {
    // Initialize Oracle client if not already done
    oracledb.initOracleClient({ libDir: "" });

    const connection = await oracledb.getConnection(databaseConfig);
    if (process.env.NODE_ENV !== 'production') {
        globalThis.loa_dbconnection = connection; // Cache connection in global variable
    }
    return connection;
}

// Initialize or get existing database connection
export const loa_getDbConnection = async (): Promise<ResultOrError> => {
    if (globalThis.loa_dbconnection) {
        try {
            await globalThis.loa_dbconnection.ping(); // Check connection health
            return {
                success: true,
                data: globalThis.loa_dbconnection
            }
        } catch (err) {
            console.error('Existing connection is not healthy, reconnecting...', err);
            // Create a new connection if none exists or the existing one is invalid
            await closeDbConnection();
            return {
                success: true,
                data: await createNewConnection()
            }
        }
    }

    try {
        // Initialize Oracle client if not already done
        oracledb.initOracleClient({ libDir: "" });

        const connection = await oracledb.getConnection(loa_databaseConfig);
        if (process.env.NODE_ENV !== 'production') {
            globalThis.loa_dbconnection = connection; // Cache connection in global variable
        }
        return {
            success: true,
            data: connection
        };
    } catch (err: any) {
        return {
            success: false,
            error: err.message ?? ''
        };
    }
};

// Ensure to handle cleanup and disconnection properly
export const closeDbConnection = async () => {
    if (globalThis.loa_dbconnection) {
        try {
            await globalThis.loa_dbconnection.close();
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