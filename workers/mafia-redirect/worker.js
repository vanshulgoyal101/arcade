// Short link: mafia.vanshul.com/* -> games.vanshul.com/mafia/, keeping ?room=CODE invites.
export default {
  fetch(request) {
    const { search } = new URL(request.url);
    return new Response(null, {
      status: 301,
      headers: {
        location: `https://games.vanshul.com/mafia/${search}`,
        'cache-control': 'public, max-age=3600',
      },
    });
  },
};
