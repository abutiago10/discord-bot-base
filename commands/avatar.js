module.exports = {
    name: 'avatar',
    description: 'Get the avatar of a user',
    options: [
        {
            name: 'user',
            description: 'The user to get the avatar of',
            type: 6, // USER
            required: false
        }
    ],
    async execute({interaction, client, message, args = []}) {
        const isSlash = !!interaction;
        const user = isSlash
            ? interaction.options.getUser('user') || interaction.user
            : message.mentions.users.first() || client.users.cache.get(args[0]) || message.author;

        const avatarUrl = user.displayAvatarURL({ dynamic: true, size: 1024 }); //dont change the size please please please

        return (message || interaction).reply({ content: `${user.tag}'s avatar: ${avatarUrl}`, ephemeral: true });
    }
}