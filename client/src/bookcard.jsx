//this is where we will have our book blueprint layout
const bookCard = ({ library , removeBook}) => {
    const getReadStatus = (status) => {
        if (status === true) return "Finished Reading"
        if (status === false) return "Not Finished Reading"
        return "Not Read Yet"
    }

    const getQuarterRating = (rating) => {
        if (rating == null || rating === '') return null
        return Math.round(Number(rating) * 4) / 4
    }

    return (
      <>
        {library.map(book => {
            const quarter = getQuarterRating(book.rating)
            const fillPercent = quarter == null ? 0 : (quarter / 5) * 100

            return (
                <article key={book.id}>
                    <button type="button" onClick={() => removeBook (book.id)}>
                    Remove
                    </button>
                    <h2>{book.title}</h2>
                    <p>Author: {book.author}</p>
                    <p>Genre: {book.genre}</p>
                    <p>Year: {book.year}</p>
                    <p>Pages: {book.pages}</p>
                    <p>Current Page: {book.currentPage}</p>
                    <p>
                        Rating:{" "}
                        {quarter == null ? (
                            "No rating"
                        ) : (
                            <>
                                <span className="star-meter">
                                    <span className="star-meter__base">☆☆☆☆☆</span>
                                    <span
                                        className="star-meter__fill"
                                        style={{ width: `${fillPercent}%` }}
                                    >
                                        ★★★★★
                                    </span>
                                </span>{" "}
                                ({quarter})
                            </>
                        )}
                    </p>
                    <p>Read: {getReadStatus(book.read)}</p>
                    <p>Last Read: {book.lastReadDate ?? "--"}</p>
                    <p>Finished Date: {book.finishedReadDate ?? "--"}</p>

                    {book.tags.length > 0 && (
                        <div className="Tags">
                            {book.tags.map((tag) => (
                                <span key={tag} className="tag">
                                    #{tag.toLowerCase()}{" "}
                                </span>
                            ))}
                        </div>
                    )}

                    <img src={book.coverUrl} alt={`Cover image for ${book.title}`} />
                </article>
            )
        })}
      </>
    )
}

export default bookCard