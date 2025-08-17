const express = require('express')
const path = require('path')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const app = express()
app.use(express.json())
const dbpath = path.join(__dirname, 'moviesData.db')
let db = null

const initializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbpath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('server running at http://localhost:3000/')
    })
  } catch (e) {
    console.log(`DB Error:${e.message}`)
    process.exit(1)
  }
}
initializeDBAndServer()

//API1
app.get('/movies/', async (request, response) => {
  const getAllMoviesQuery = `
      SELECT *
      FROM movie
      ORDER BY movie_id;
    `
  const dbResponse = await db.all(getAllMoviesQuery)
  response.send(dbResponse.map(eachObj => ({movieName: eachObj.movie_name})))
})

//API2
app.post('/movies/', async (request, response) => {
  const movieDetails = request.body
  // console.log(movieDetails)
  const {directorId, movieName, leadActor} = movieDetails

  const postMovieQuery = `
    INSERT INTO movie(director_id,movie_name,lead_actor)
    VALUES(
      ${directorId},
      '${movieName}',
      '${leadActor}'
    );
  `
  await db.run(postMovieQuery)
  response.send('Movie Successfully Added')
})

//API3
app.get('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params
  const getMovieQuery = `
   SELECT *
   FROM movie
   WHERE movie_id=${movieId};
  `
  const obj = await db.get(getMovieQuery)

  response.send({
    movieId: obj.movie_id,
    directorId: obj.director_id,
    movieName: obj.movie_name,
    leadActor: obj.lead_actor,
  })
})

//API4
app.put('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params
  const movieDetails = request.body
  const {directorId, movieName, leadActor} = movieDetails
  const updateBookQuery = `
   UPDATE movie
   SET
   director_id=${directorId},
   movie_name='${movieName}',
   lead_actor='${leadActor}'
   WHERE movie_id=${movieId};
  `
  await db.run(updateBookQuery)
  response.send('Movie Details Updated')
})

//API5
app.delete('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params
  const deleteMovieQuery = `
   DELETE 
   FROM movie
   WHERE movie_id=${movieId};
  `
  await db.run(deleteMovieQuery)
  response.send('Movie Removed')
})

//API6
app.get('/directors/', async (request, response) => {
  const getAllMoviesQuery = `
      SELECT *
      FROM director
      ORDER BY director_id;
    `
  const dbResponse = await db.all(getAllMoviesQuery)
  response.send(
    dbResponse.map(eachObj => ({
      directorId: eachObj.director_id,
      directorName: eachObj.director_name,
    })),
  )
})

//API7
app.get('/directors/:directorId/movies/', async (request, response) => {
  const {directorId} = request.params
  const getAllMoviesQuery = `
      SELECT *
      FROM movie
      WHERE director_id=${directorId};
    `
  const dbResponse = await db.all(getAllMoviesQuery)
  response.send(
    dbResponse.map(eachObj => ({
      movieName: eachObj.movie_name,
    })),
  )
})

module.exports = app
