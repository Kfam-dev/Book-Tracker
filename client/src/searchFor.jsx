// 1. Named export: helper function (returns the filtered array)
export const searchFor = (books, searchQuery) => {
  const query = searchQuery.toLowerCase().trim()

  return books.filter((item) => {
    const matchesTitle = item.title.toLowerCase().includes(query)
    const matchesAuthor = item.author.toLowerCase().includes(query)
    const matchesGenre = item.genre.toLowerCase().includes(query)
    const matchesYear = String(item.year ?? '').toLowerCase().includes(query)

    return matchesTitle || matchesAuthor || matchesGenre || matchesYear
  })
}

// 2. Default export: React component (displays the count)
const SearchCounter = ({ books = [], total = 0}) => {
  return <p>{books.length} books shown / {total} books shown</p>
}

export default SearchCounter