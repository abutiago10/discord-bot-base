//user banner not avatar/icon/image

module.exports = {
    name: 'banner',
    description: 'Get the banner of a user',
    options: [
        {
            name: 'user',
            description: 'The user to get the banner of',
            type: 6, // USER
            required: false
        }
    ],
    async execute({interaction, client, message, args = []}) {
        const isSlash = !!interaction;
        const user = isSlash
            ? interaction.options.getUser('user') || interaction.user
            : message.mentions.users.first() || client.users.cache.get(args[0]) || message.author;

        const wantedUser = await client.users.fetch(user.id, { force: true });
        const bannerUrl = wantedUser.bannerURL({ dynamic: true, size: 1024 });

        if(!bannerUrl) {
            return (message || interaction).reply({ content: `${user.tag} does not have a banner.`, ephemeral: true });
        }
        return (message || interaction).reply({ content: `${user.tag}'s banner: ${bannerUrl}`, ephemeral: true });
    }
}