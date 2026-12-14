// Site metadata and the GitHub GraphQL query, from the Gatsby-era
// src/data/data.js. Fields the site never used were dropped.

export default {
  SiteTitle: 'Zachary Linkletter',
  SiteAuthor: 'Zachary Linkletter',
  SiteDescription: "Z. Linkletter's Personal Blog",
  SiteContact: {
    email: 'zack@linkletter.dev',
  },
  githubApiQuery: `query ($number_of_repos: Int!) {
    viewer {
      name
      avatarUrl
      isHireable
      resourcePath
      followers {
        totalCount
      }
      repositories(last: $number_of_repos, privacy: PUBLIC, orderBy: { field: UPDATED_AT, direction:ASC } ) {
        nodes {
          name
          description
          homepageUrl
          forkCount
          createdAt
          updatedAt
          resourcePath
          languages(last: 1, orderBy: { field: SIZE, direction:ASC } ) {
            edges {
              node {
                name
                color
              }
            }
          }
          licenseInfo {
            name
          }
          stargazers {
            totalCount
          }
        }
      }
    }
  }`,
  githubApiVariables: {
    number_of_repos: 12,
  },
}
