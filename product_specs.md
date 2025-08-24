## Overview
We are building an AI agent that can help with an ICP search. Following are different stages of the search.
1. LLM call to get the audience criteria -> Max 3 criteria.

2. Using the criteria call and get the reqeust payload for 
persons and get 5 results for it.

3. For these 5 results concurrently launch agent to check if
audience criteria are satisified for them.

4. Wait until all 5 results are there and if passes then move
ahead or move to point 2.


## Search functionality
- This is primarily a web app.
- This is a simple screen that takes in the search text for the ICP. Along with this there is a long text with any relevant documents around the ICP. Also, there is a dropdown with the category to be used to search. RIght now we have only a single category 'sales'.
- The search text has to be greater than the 10 characters.
- The document can be empty.
- When user submits the requests, we will get an identifier in response using which we can poll for the overall request status. Should a loader on the button till we get response to this request.
- There are different states of search functionality.
    a. CREATING_CRITERIAS - initial state.
    b. SEARCHING_LEADS.
    c. terminal state - SUCCESS/FAILURE.
- As and when we have the result from a state, that will be rendered on the UI.
- When CREATING_CRITERIAS is done, the state transitions to SEARCHING_LEADS we will have the 3 criterias generated and stored and the polling API will return these criterias in return.
- When SEARCHING_LEADS is done, the state transitions to the terminal state we will have a list of profiles in case the state is SUCCESS. We will have the error details, in case the state is a FAILURE.
- The leads are listed in a table view with the columns as name, company, linkedin URL with hyperlink, each criteria listed in a different column with a label matches/no-match. Also a tooltip hovering on which will show the rationale behind choosing the lead.

## Core entities

### Criterions
This is the outcome of the result when the CREATING_CRITERIAS state is done.
- Array of string of criterias

### Lead
- name: String
- company: String
- jobTitle: String
- linkedInUrl: String
- criterionList: List<CriteriaMatch>
- description: String - Lists down the rationale for the match.

### CriteriaMatch
- name: String
- match: Boolean - If the criteria is a match of not.


