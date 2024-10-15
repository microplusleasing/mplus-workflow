import { getDbConnection } from "./db"

export interface IOracleUsermap {
    oracle_user: IOracleUser
}
export interface IOracleUser {
    full_name: string
    first_name: string
    last_name: string
    email: string
}

/**
 * Mapping data Username from Oracle
 */
export async function maporacleuser<T>(
    data: T | T[],  // Accepts both an array or an object
    fieldName: keyof T  // Field name in the Prisma model to map
): Promise<(T & { oracle_user: IOracleUser }) | (T & { oracle_user: IOracleUser })[]> {
    let connectiondb = await getDbConnection();

    if (!connectiondb.success) {
        // Return data with an empty oracle_user if the connection fails
        const emptyUser = { full_name: '', first_name: '', last_name: '' };
        if (Array.isArray(data)) {
            return data.map(item => ({ ...item, oracle_user: emptyUser })) as (T & { oracle_user: IOracleUser })[];
        }
        return { ...data, oracle_user: emptyUser } as T & { oracle_user: IOracleUser };
    }

    let connection = connectiondb.data;

    // Collect all usernames (array case)
    let usernames: string[] = [];
    if (Array.isArray(data)) {
        usernames = data.map(item => item[fieldName] as unknown as string).filter(Boolean); // Filter out null or undefined values
    } else {
        const username = data[fieldName] as unknown as string;
        if (username) usernames.push(username);  // Add only if not null or undefined
    }

    // Remove duplicates to avoid redundant database calls
    const uniqueUsernames = Array.from(new Set(usernames));

    // Create a map to store the results of the Oracle query
    let oracleUsersMap: { [key: string]: IOracleUser } = {};

    try {
        if (uniqueUsernames.length > 0) {
            // Dynamically create placeholders (:username1, :username2, ...)
            const placeholders = uniqueUsernames.map((_, index) => `:username${index + 1}`).join(', ');
            // Construct the SQL query
            const query = `
                SELECT
                    A.USERNAME,
                    B.EMP_NAME,
                    B.EMP_LNAME,
                    (B.EMP_NAME || ' ' || B.EMP_LNAME) AS FULL_NAME,
                    B.EMAIL
                FROM
                    USERS A
                INNER JOIN
                    EMP B ON A.USERID = B.EMP_ID
                WHERE
                    A.USERNAME IN (${placeholders})
            `;


            // Create an object with bind parameters for each unique username
            const bindParams = uniqueUsernames.reduce((acc, value, index) => {
                acc[`username${index + 1}`] = value;
                return acc;
            }, {} as { [key: string]: string });

            // Execute the query with uniqueUsernames as parameters

            const result = await connection.execute(query, bindParams, { outFormat: 4002 });

            // Map results by username
            if (result.rows) {
                (result.rows as { USERNAME: string; EMP_NAME: string; EMP_LNAME: string; FULL_NAME: string; EMAIL: string; }[]).forEach((row) => {
                    oracleUsersMap[row.USERNAME] = {
                        full_name: row.FULL_NAME,
                        first_name: row.EMP_NAME,
                        last_name: row.EMP_LNAME,
                        email: row.EMAIL
                    };
                });
            }
        }
    } catch (e) {
        console.error(e);
    }

    // Helper function to map a single record
    const mapSingleRecord = (record: T): T & { oracle_user: IOracleUser } => {
        let username = record[fieldName] as unknown as string;
        const oracle_user = oracleUsersMap[username] || { full_name: '', first_name: '', last_name: '' };  // Default if no match
        return { ...record, oracle_user };
    };

    try {
        // Check if data is an array
        if (Array.isArray(data)) {
            const mappedData = data.map(mapSingleRecord);  // Map all array items
            return mappedData;
        } else {
            // Handle single object
            const mappedData = mapSingleRecord(data);
            return mappedData;
        }
    } catch (e) {
        console.error(e);
        throw new Error('Error while mapping Oracle users');
    }
}

/**
 * Mapping data Username from Oracle (multiple fields)
 */
export async function maporacleuserArray<T>(
    data: T | T[],  // Accepts both an array or an object
    mappings: { obj_name: string; fieldname: keyof T }[]  // Array of mappings for each field
): Promise<(T & Record<string, IOracleUser>) | (T & Record<string, IOracleUser>)[]> {
    let connectiondb = await getDbConnection();

    if (!connectiondb.success) {
        // Return data with empty oracle_user objects if the connection fails
        const emptyUser = { full_name: '', first_name: '', last_name: '' };
        if (Array.isArray(data)) {
            return data.map(item => {
                let newItem = { ...item } as T & Record<string, IOracleUser>;
                mappings.forEach(({ obj_name }) => {
                    (newItem as any)[obj_name] = emptyUser;
                });
                return newItem;
            }) as (T & Record<string, IOracleUser>)[];
        }
        let newItem = { ...data } as T & Record<string, IOracleUser>;
        mappings.forEach(({ obj_name }) => {
            (newItem as any)[obj_name] = emptyUser;
        });
        return newItem;
    }

    let connection = connectiondb.data;

    // Collect all usernames (array case)
    let usernames: string[] = [];
    if (Array.isArray(data)) {
        mappings.forEach(({ fieldname }) => {
            usernames.push(...data.map(item => item[fieldname] as unknown as string).filter(Boolean));
        });
    } else {
        mappings.forEach(({ fieldname }) => {
            const username = data[fieldname] as unknown as string;
            if (username) usernames.push(username);
        });
    }

    // Remove duplicates to avoid redundant database calls
    const uniqueUsernames = Array.from(new Set(usernames));

    // Create a map to store the results of the Oracle query
    let oracleUsersMap: { [key: string]: IOracleUser } = {};

    try {
        if (uniqueUsernames.length > 0) {
            // Dynamically create placeholders (:username1, :username2, ...)
            const placeholders = uniqueUsernames.map((_, index) => `:username${index + 1}`).join(', ');
            // Construct the SQL query
            const query = `
                SELECT
                    A.USERNAME,
                    B.EMP_NAME,
                    B.EMP_LNAME,
                    (B.EMP_NAME || ' ' || B.EMP_LNAME) AS FULL_NAME,
                    B.EMAIL
                FROM
                    USERS A
                INNER JOIN
                    EMP B ON A.USERID = B.EMP_ID
                WHERE
                    A.USERNAME IN (${placeholders})
            `;

            // Create an object with bind parameters for each unique username
            const bindParams = uniqueUsernames.reduce((acc, value, index) => {
                acc[`username${index + 1}`] = value;
                return acc;
            }, {} as { [key: string]: string });

            // Execute the query with uniqueUsernames as parameters
            const result = await connection.execute(query, bindParams, { outFormat: 4002 });

            // Map results by username
            if (result.rows) {
                (result.rows as { USERNAME: string; EMP_NAME: string; EMP_LNAME: string; FULL_NAME: string; EMAIL: string; }[]).forEach((row) => {
                    oracleUsersMap[row.USERNAME] = {
                        full_name: row.FULL_NAME,
                        first_name: row.EMP_NAME,
                        last_name: row.EMP_LNAME,
                        email: row.EMAIL
                    };
                });
            }
        }
    } catch (e) {
        console.error(e);
    }

    // Helper function to map a single record
    const mapSingleRecord = (record: T): T & Record<string, IOracleUser> => {
        let newRecord = { ...record } as T & Record<string, IOracleUser>;
        mappings.forEach(({ obj_name, fieldname }) => {
            const username = record[fieldname] as unknown as string;
            (newRecord as any)[obj_name] = oracleUsersMap[username] || { full_name: '', first_name: '', last_name: '' };
        });
        return newRecord;
    };

    try {
        // Check if data is an array
        if (Array.isArray(data)) {
            const mappedData = data.map(mapSingleRecord);  // Map all array items
            return mappedData;
        } else {
            // Handle single object
            const mappedData = mapSingleRecord(data);
            return mappedData;
        }
    } catch (e) {
        console.error(e);
        throw new Error('Error while mapping Oracle users');
    }
}

