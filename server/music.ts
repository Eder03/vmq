// Builds the document /addMusic inserts. New games always wait for approval.
export function toMusicDoc(body: Record<string, unknown>) {
  return {
    mediaType: 'game',
    //Strings
    game: body.game,
    series: body.series,

    //Songs Object
    songs: body.songs,

    //Arrays
    platforms: body.platforms,
    genres: body.genres,

    //Strings + Boolean
    publisher: body.publisher,
    developer: body.developer,
    approved: false,
  };
}
