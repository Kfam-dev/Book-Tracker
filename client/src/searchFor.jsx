  //searchQuery code starts below
  // 1. searchQuery = what's in the search box right now
  // 2. query = cleaned-up version of searchQuery
  const searchFor = (item , searchQuery) => {
  const query = searchQuery.toLowerCase().trim()
  const visableBooks = item.filter((items) => {

    const matchesTitle = items.title.toLowerCase().includes(query)
    const matchesAuthor = items.author.toLowerCase().includes(query)
    const matchesGenre = items.genre.toLowerCase().includes(query)
    const matchesYear = String(items.year ?? '').toLowerCase().includes(query)

  // query = '' -> book field includes '' -> true -> book goes into visableBooks
  // 1. Your full list comes in as `items`
  // 2. You compare `query` against ONE book at a time inside `.filter(...)`
  // 3. Whatever books return `true` land in `visableBooks`

    return matchesTitle || matchesAuthor || matchesGenre || matchesYear
  })


return visableBooks
}

export default searchFor