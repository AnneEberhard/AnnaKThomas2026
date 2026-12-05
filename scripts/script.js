// functions for home Page

/**
 * initializes rendering of home page
 * upper part is rendered via renderMainSite
 */
function renderHomePage() {
  renderMainSite("home");
  renderMainSite("new");
  renderBookOverview();
  renderAboutMe("about");
  renderMainSite("fantasy");
  renderMainSite("historical");
  renderMainSite("novellas");
  renderMainSite("buy");
}

/**
 * initializes rendering of home page overview part (bottom)
 */
function renderBookOverview() {
  let bookOverview = document.getElementById("bookOverview");
  bookOverview.innerHTML = templateOverview();
  fillOverviewColumns();
}

/**
 * generates template for homepage overview based on set language
 * fills column headers (such as "Fantasy")
 * uses global variable overview that is loaded on init
 */
function templateOverview() {
  let columns = "";
  columns += `<h3 id="overview">${setLanguage === "de" ? "Der Überblick über meine Bücher" : "Overview of my books"}</h3>`;
  for (let i = 0; i < overview.length; i++) {
    if (setLanguage == "de") {
      columnHeader = overview[i].de;
    } else {
      columnHeader = overview[i].en;
    }
    let genreLink = overview[i].genreLink;
    columns += `<div class="column" id="homeBottomColumn${i}">
      <a class="columnHeader" href="${genreLink}" >${columnHeader}</a> </div>`;
  }
  return columns;
}

/**
 * fills overview template columns with the respective books
 * based on set language and global variable overview
 */
function fillOverviewColumns() {
  for (let i = 0; i < overview.length; i++) {
    targetdiv = document.getElementById(`homeBottomColumn${i}`);
    booksArray = overview[i].books;
    for (let j = 0; j < booksArray.length; j++) {
      if (setLanguage == "de") {
        bookName = booksArray[j].languages.de;
      } else {
        bookName = booksArray[j].languages.en;
      }
      bookLink = booksArray[j].internalLink;
      targetdiv.innerHTML += /*html*/ `<a class="columnContent" href="${bookLink}" >${bookName}</a>`;
    }
  }
}

// functions for section about me

/**
 * initializes rendering of about me page
 * initializes rendering the navigation at the bottom
 * @param {string} id - needed for nav highlight
 */
function renderAboutMe(id) {
  let headline = document.getElementById("aboutMeHeadline");
  let aboutMeText = document.getElementById("aboutMeText");
  headline.innerHTML = "";
  aboutMeText.innerHTML = "";
  headline.innerHTML = templateAboutMeHead();
  aboutMeText.innerHTML = templateAboutMeText();
}

/**
 * generates the header for the about me section
 * uses global variable aboutMe (fetched by loadGeneralData)
 */
function templateAboutMeHead() {
  let headline = aboutMe[setLanguage].headline;
  let template = `<h2 id="about">${headline}</h2>`;
  return template;
}

/**
 * generates the header for the about me section
 * uses global variable aboutMe (fetched by loadGeneralData)
 */
function templateAboutMeText() {
  templateHTML ="";
  for (let paragraph of aboutMe[setLanguage].paragraphs) {
    templateHTML += `<p>${paragraph}</p>`;
  }
  return templateHTML;
}

// functions for main sites

/**
 * initializes the rendering of all pages on the root level except for about me
 * is called from global variable functionMap
 * using the global variable mainSites that is loaded on init
 * initializes rendering the nav on root level
 * @param {string} siteId - id for site
 */
function renderMainSite(siteId) {
  let divId = siteId + "Top";
  let topDiv = document.getElementById(divId);
  let siteIndex = findSiteIndexById(mainSites, siteId);
  if (siteIndex !== -1) {
    let site = mainSites[siteIndex].languages[setLanguage];
    let templateHTML =
      generateSiteTitle(site.title, siteId) +
      generateSiteParagraphs(site.paragraphs);
    if (siteId == "buy") {
      for (let section of site.sections) {
        templateHTML += generateSectionExtern(section);
      }
    } else {
      for (let section of site.sections) {
        templateHTML += generateSection(section);
      }
    }
    topDiv.innerHTML = templateHTML;
  } else {
    console.log(`SiteId '${siteId}' not found`);
  }
}

/**
 * generates the site title based on set language
 * @param {string} title - respective title for site
 */
function generateSiteTitle(title, siteId) {
  return `<h2 id"${siteId}">${title}</h2>`;
}

/**
 * generates the site paragraphs based on set language
 * @param {Array} paragraphs - array filled with strings
 */
function generateSiteParagraphs(paragraphs) {
  return `<div class="siteParagraphs">${paragraphs
    .map((paragraph) => `<p>${paragraph}</p>`)
    .join("")}</div>`;
}

/**
 * generates the lower section on a main site based on set language
 * links only intern
 * @param {Object[]} sections - JSONArray filled with info such as books and links
 */
function generateSection(section) {
  return `
    <h3>${section.subtitle}</h3>
    <div class="sectionParagraphs">
      ${section.paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join("")}
    </div>
    <div class="siteNavTop">
      ${section.links
        .map(
          (link) =>
            `<a class="siteNavTopLink" href="${link.url}">${link.text}</a>`,
        )
        .join("")}
    </div>`;
}

/**
 * generates the lower section on a main site based on set language
 * links extern
 * @param {Object[]} sections - JSONArray filled with info such as books and links
 */
function generateSectionExtern(section) {
  return `
    <h3>${section.subtitle}</h3>
    <div class="sectionParagraphs">
      ${section.paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join("")}
    </div>
    <div class="siteNavTop">
      ${section.links
        .map(
          (link) =>
            `<a target="_blank" rel="noopener noreferrer" class="siteNavTopLink" href="${link.url}">${link.text}</a>`,
        )
        .join("")}
    </div>`;
}

// functions for book sites

/**
 * initializes the rendering of a book/series overview site
 * is called from global variable functionMap
 * params stem from pageData
 * initializes rendering the nav on booksite level
 * @param {string} id - id of book or series - do not confuse with single bookId
 * @param {boolean} seriesExists - depending on whether it is more than one book
 */
function renderBookSite(genre, id, seriesExists) {
  if (seriesExists == true) {
    data = collectBooksOfSeries(genre, id);
    bookId = data[0].bookId;
  } else {
    data = findBookById(genre, id);
    bookId = id;
  }
  if (!data) {
    console.log(`Unknown book: ${id}`);
    return;
  }
  if (setLanguage == "en" && (id == "elves" || id == "bards")) {
    renderSeriesInSeries(data, `${id}Bottom`);
  } 
  else {
    renderBookDetails(data, `${id}Bottom`);
  }
  renderBookSiteTop(id);
  renderBackground(id);
  if (id != "") {
    renderPersonage(id);
  }
  renderSourcesSite(id);
  if (["elves", "odyssey", "masks", "alster"].includes(id)) {
    renderFamilyTrees(id);
  }
  if (["frida"].includes(id)) {
    renderResearch(id);
  }
  if (["odyssey", "masks"].includes(id)) {
    renderTimeline(id);
  }
  if (
    [
      "bards",
      "children",
      "counts",
      "elves",
      "masks",
      "mind",
      "odyssey",
    ].includes(id)
  ) {
    renderBonusLinks(id);
  }
}

/**
 * collects all books of a series in a new JSONArray
 * uses global variable allBooks that is loaded on init
 * @param {string} targetGenre - respective genre
 * @param {string} targetSeries - id of series such as children
 * @returns {Object[]} seriesArray is returned if the length is > 0
 */
function collectBooksOfSeries(targetGenre, targetSeries) {
  let seriesArray = [];
  for (let i = 0; i < allBooks.length; i++) {
    if (allBooks[i].genre === targetGenre) {
      for (let j = 0; j < allBooks[i].books.length; j++) {
        if (allBooks[i].books[j].seriesId === targetSeries) {
          let seriesBook = allBooks[i].books[j];
          seriesArray.push(seriesBook);
        }
      }
    }
  }
  return seriesArray.length > 0 ? seriesArray : null;
}

/**
 * finds the book based on its bookId (for books that are not part of a series)
 * uses global variable allBooks that is loaded on init
 * @param {string} targetGenre - respective genre
 * @param {string} targetBook - id of book such as mind
 * @returns {Object[]} JSONArray with respective book info
 */
function findBookById(targetGenre, targetBook) {
  for (let i = 0; i < allBooks.length; i++) {
    if (allBooks[i].genre === targetGenre) {
      for (let j = 0; j < allBooks[i].books.length; j++)
        if (allBooks[i].books[j].bookId === targetBook) {
          return allBooks[i].books[j];
        }
    }
  }
  return null;
}

/**
 * renders the top site of the book site
 * uses global variable topSites that is loaded on init
 * @param {string} siteId - id of book / series and thus the site
 * @param {string} divId - id of the div into which is rendered
 */
function renderBookSiteTop(siteId) {
  let divId = siteId + "Top";
  let topDiv = document.getElementById(divId);
  let siteIndex = findSiteIndexById(topSites, siteId);

  if (siteIndex !== -1) {
    let site = topSites[siteIndex].languages[setLanguage];
    let translationExists = topSites[siteIndex].translationExists;
    topDiv.innerHTML =
      generateBookSiteTitle(site.title) +
      generateBookSiteParagraphs(site.paragraphs) +
      getTranslationStatusText(translationExists, setLanguage) +
      renderButtonsLanguage(translationExists) +
      generateBookSiteNavTop(site.links);
  } else {
    console.log(`SiteId '${siteId}' not found`);
  }
}


/**
 * generates the site title/header
 * @param {string} title - id of book / series and thus the site
 * @returns {HTMLElement} header for the booksite
 */
function generateBookSiteTitle(title) {
  return `<h2>${title}</h2>`;
}

/**
 * generates the upper paragraphs of the site
 * @param {Array} paragraphs - respective array filled with strings
 * @returns {HTMLElement} header for the booksite
 */
function generateBookSiteParagraphs(paragraphs) {
  return `<div class="siteParagraphs">${paragraphs
    .map((paragraph) => `<p>${paragraph}</p>`)
    .join("")}</div>`;
}

/**
 * checks if a translation is true, progress or planned and genereates respective div with text
 * @param {string} translationExists - information for the respective book out of topSites json
 * @param {string} setLanguage - global variable that is checked depending on browser and user input
 * @returns {HTMLElement} respective HTML
 */
function getTranslationStatusText(translationExists, setLanguage) {
  if (translationExists === "true") {
    return setLanguage === "de"
      ? "<p>Eine Übersetzung ins Englische ist vorhanden.</p>"
      : "<p>An English translation is available.</p>";
  } else if (translationExists === "progress") {
    return setLanguage === "de"
      ? "<p>Eine Übersetzung ins Englische ist in Arbeit.</p>"
      : "<p>A translation into English is in progress.</p>";
  } else if (translationExists === "planned") {
    return setLanguage === "de"
      ? "<p>Eine Übersetzung ins Englische ist geplant.</p>"
      : "<p>A translation into English is planned.</p>";
  } else {
    return setLanguage === "de"
      ? "<p>Bis jetzt ist keine Übersetzung ins Englische verfügbar.</p>"
      : "<p>There is no English translation available yet.</p>";
  }
}

/**
 * renders the in text teranslation buttons 
 * bold is based on global variable setlanguage
 * @param {boolean} translationExists - info of book out of json topsites
 */
function renderButtonsLanguage(translationExists) {
  let template = "";
if (!translationExists){
  return template
}
if (setLanguage =="de") {
  template = `
    <div id="languageSelectioninText"> Hier klicken zum Wechsel zwischen 
      <a id="de" class="navLink" onclick="german()"><b>Deutsch</b></a> |
      <a id="en" class="navLink" onclick="english()">English</a><br><br>
    </div>`
} else {
  template = `
    <div id="languageSelectioninText"> Click here to switch between 
      <a id="de" class="navLink" onclick="german()">Deutsch</a> |
      <a id="de" class="navLink" onclick="german()"><b>English</b></a>
      <br><br>
    </div>`
}
return template;
}


/**
 * generates the upper navigation of the site, leading to subsites
 * @param {Object[]} links - JSONArray with links and linktext
 * @returns {HTMLElement} upper navigation
 */
function generateBookSiteNavTop(links) {
  return `<div class="siteNavTop">${links
    .map(
      (link) => `<a class="siteNavTopLink" href="${link.url}">${link.text}</a>`,
    )
    .join("")}</div>`;
}

/**
 * renders the content for each book of a series whose book count is higher than in the other language
 * e.g. first book of the "Of Elves and Wolves" series in German equals four books in the translation
 * @param {Object[]} bookData - JSONArray of the series (array of JSONs)
 * @param {string} divId - id of the div into which is rendered
 */
function renderSeriesInSeries(seriesData, divId) {
  let bottomDiv = document.getElementById(divId);
  let templateHTML = "";
  for (let i = 0; i < seriesData.length; i++) {
    let bookEnglishArray = seriesData[i].languages[setLanguage];
    for (let seriesEnglishBook of bookEnglishArray) {
      templateHTML += generateBookDetailsTemplate(seriesEnglishBook);
    }
    bottomDiv.innerHTML = templateHTML;
  }
}

/**
 * renders the content for each book with image, text and links
 * depending on whether the book is a series or a standalone
 * @param {Object[]} bookData - JSONArray of either one book (Json) or one series (array of JSONs)
 * @param {string} divId - id of the div into which is rendered
 */
function renderBookDetails(bookData, divId) {
  let bottomDiv = document.getElementById(divId);
  let templateHTML = "";
  if (bookData.length > 0) {
    let seriesBooks = bookData.filter(
      (b) => b.seriesId === bookData[0].seriesId,
    );
    for (let seriesBook of seriesBooks) {
      let bookId = seriesBook.bookId;
      templateHTML += generateBookDetailsTemplate(
        seriesBook.languages[setLanguage],
        bookId,
      );
    }
  } else {
    let bookId = bookData.bookId;
    let book = bookData.languages[setLanguage];
    templateHTML = generateBookDetailsTemplate(book, bookId);
  }
  bottomDiv.innerHTML = templateHTML;
}

/**
 * generates the content for each book with image, text and links
 * @param {Object[]} book - JSONArray of the respective book in the correct language (ultimately from allBooks)
 * @returns {HTMLElement} book content
 */
function generateBookDetailsTemplate(book, bookId) {
  let paragraphsHTML = book.paragraphs
    .map((paragraph) => `<p>${paragraph}</p>`)
    .join("");
  const secondLinkHTML = book.externalLink2
    ? `<a target="_blank" rel="noopener noreferrer" class="amazonLink" href="${book.externalLink2}">${setLanguage === "de" ? "Link zu anderen Händlern" : "Link to other shops"}</a>`
    : "";
  if (setLanguage === "de") {
    return `<div class="bookContainer" id="${bookId}">
      <img class="cover" src="${book.imageURL}" alt="">
      <div class="bookContainerText">
        <h3>${book.title}</h3> 
        ${paragraphsHTML}
        <a target="_blank" rel="noopener noreferrer" class="amazonLink" href="${book.externalLink}">Link zu Amazon</a>
         ${secondLinkHTML}
        </div>
    </div>`;
  } else {
    return `<div class="bookContainer">
      <img class="cover" src="${book.imageURL}" alt="">
      <div class="bookContainerText">
        <h3>${book.title}</h3> 
        ${paragraphsHTML}
        <a target="_blank" rel="noopener noreferrer" class="amazonLink" href="${book.externalLink}">Link to Amazon</a>
         ${secondLinkHTML}
      </div>
    </div>`;
  }
  return;
}
