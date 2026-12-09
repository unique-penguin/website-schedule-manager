# MADE WITH AI
I don't like to use AI, it makes me feel like I don't know what I'm doing and that I'm not progressing.
You write words about what you want, it makes it, you see the result, but I never learned why it made the decisions it made, I have the same fellings about the compiler and I guess the only solution is to make my own, you know start from scratch and write my own stuff all the way from bare metal. I know it's unrealistic to make something better than we currently have, but at least it will be a learning -,\`experience\`,-.

# Website Schedule Manager
Website made to manager your schedule, you can add events and group them with calendars.

## Setup and run
1. Run a Mariadb's docker container image;
2. Change the Mariadb's *host*, *port*, *user*, *password* and *database* in `server.js` and `setup-database,js`;
3. Run `node setup-database.js` to setup the tables on the database;
4. Run `node server.js` to start.

### Event database structure
For the database to be used by multiple systems I feel the need to standardaze how event's are stored and I feel like this is the base, event's need an name, a begining and an end. I thought about storing duration instead of end, but it feels easier to store the end than the duration.
- event
    - string name
    - uint64 start_time (unix_time)
    - uint64 end_time (unix_time)