const { Client, GatewayIntentBits, Collection, REST, Routes, ActivityType } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });
const { Database } = require('st.db');
const fs = require('fs');
const path = require('path');
require('dotenv').config(); //load .env file


//config
const TOKEN = process.env.TOKEN; //token here
const settingsDb = new Database('./database/settings.json'); //settings db init
const prefix = settingsDb.get('prefix') || '+'; //prefix here

//validate config
const required = [
    { name: 'TOKEN', value: TOKEN }
];

const missing = required.filter(item => !item.value);
if (missing.length > 0) {
    console.error(`Missing required configuration: ${missing.map(item => item.name).join(', ')}`);
    process.exit(1);
};

//commands here
client.commands = new Collection();

const commandsPath = path.join(__dirname, '../commands');

if (!fs.existsSync(commandsPath)) {
    console.error(`Commands directory not found at path: ${commandsPath}`);
    process.exit(1);
};

//load commands here
//support both prefix and slash in 1 file : like +ping or /ping will both call /commands/ping.js
const slashCommands = []; //empty for now

for (const file of fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'))) {
    try {
        const command = require(path.join(commandsPath, file));
        if(!command.name) {
            console.error(`${file} is missing a name`);
            continue;
        }
        if(!command.execute) {
            console.error(`${file} is missing an execute function`);
            continue;
        }
        if(!command.description) {
            console.error(`${file} is missing a description`);
            continue;
        }
        
        client.commands.set(command.name, command);
        slashCommands.push({
            name: command.name,
            description: command.description,
            type: 1,
            options: command.options || []
        });

        console.log(`Loaded command: ${command.name}`);
    } catch (error) {
        console.error(`Error loading command file ${file}:`, error);
    }
};


//prefix commands handler here
client.on('messageCreate', async message => {
    if(message.author.bot || !message.guild) return;
    if(!message.content.startsWith(prefix)) return;

    const args = message.content.slice(prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    if(!commandName) return;

    const command = client.commands.get(commandName);
    if(!command) return;

    try {
        await command.execute({client, message, args});
    } catch (error) {
        await console.error(`Error executing command ${commandName}:`, error);
        await message.reply('There was an error trying to execute that command!'); //added await because i remember it wont work without it if we do 2 stuff in the same time
    }
});


//slash commands handler here
client.on('interactionCreate', async interaction => {
    if(!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if(!command) return;

    try {
        await command.execute({ client, interaction, args: [] });
    } catch (error) {
        console.error(`Error executing command ${interaction.commandName}:`, error);
        await interaction.reply({ content: 'There was an error trying to execute that command!', ephemeral: true });

        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content: 'There was an error tryinng to execute that command!', ephemeral: true });
        } else {
            await interaction.reply({ content: 'There was an error trying to execute that comand!', ephemeral: true });
        }
    }
});

//ready event here
client.once('ready', async () => {
    console.log(`Logged in as ${client.user.tag}!`);

    //save clinet id in settings
    settingsDb.set('clientId', client.user.id);

    const rest = new REST({ version: '10' }).setToken(TOKEN);

    try {
        await rest.put(
            Routes.applicationCommands(client.user.id),
            { body: slashCommands }
        );
        console.log('Successfully registered application commands in all servers.');
    } catch (error) {
        console.error('Error registering application commands in all servers the bot in: ', error
        )
    }

    //invite link in console
    const inviteLink = `https://discord.com/oauth2/authorize?client_id=${client.user.id}&scope=bot%20applications.commands&permissions=8`;
    console.log(`Invite link: ${inviteLink} with adminstator`);

    //set status here
    let currentStatus = null;

    setInterval(() => {
        const status = settingsDb.get('status');
        if(status && status.text && status.type) {
            const types = {
                PLAYING: ActivityType.Playing,
                STREAMING: ActivityType.Streaming,
                LISTENING: ActivityType.Listening,
                WATCHING: ActivityType.Watching,
                COMPETING: ActivityType.Competing
            };

            const type = types[status.type.toUpperCase()];
            if(type==undefined) {
                return console.error(`Invalid status type: ${status.type}. Valid types are: PLAYING, STREAMING, LISTENING, WATCHING, COMPETING`); //return error to stop spamming
            }
            const newStatus = `${status.type.toUpperCase()}: ${status.text}`;
            if (currentStatus === newStatus) {
                return; //and do nothing
            };
            client.user.setActivity(status.text, { type });
            currentStatus = newStatus;
            console.log(`Status set to: ${status.type.toUpperCase()}: ${status.text}`);
        };
    }, 5000); //every 5 seconds check
});

client.login(TOKEN).catch(error => {
    console.error('Error logging in: ', error);
    process.exit(1);
});