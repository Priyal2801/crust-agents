// import { config } from "./src/config/env";

// interface CrustdataSuccessResponse {
//   success: true;
//   data: {
//     results: any[];
//     [key: string]: any;
//   };
//   hasResults: boolean;
// }

// const request = {
//   filters: {
//     op: "or",
//     conditions: [
//       {
//         op: ".",
//         column: "skills",
//         value: "Head of Sales",
//       },
//       {
//         op: ".",
//         column: "current_employers.title",
//         value: "Head of Sales",
//       },
//       {
//         op: ".",
//         column: "past_employers.title",
//         value: "Head of Sales",
//       },
//       {
//         op: ".",
//         column: "all_employers.title",
//         value: "Head of Sales",
//       },
//       {
//         op: ".",
//         column: "current_employers.function_category",
//         value: "Head of Sales",
//       },
//       {
//         op: ".",
//         column: "past_employers.function_category",
//         value: "Head of Sales",
//       },
//       {
//         op: ".",
//         column: "all_employers.function_category",
//         value: "Head of Sales",
//       },
//       {
//         op: ".",
//         column: "region",
//         value: "United States",
//       },
//       {
//         op: ".",
//         column: "current_employers.company_headquarters_country",
//         value: "United States",
//       },
//       {
//         op: ".",
//         column: "past_employers.company_headquarters_country",
//         value: "United States",
//       },
//       {
//         op: ".",
//         column: "all_employers.company_headquarters_country",
//         value: "United States",
//       },
//       {
//         op: ".",
//         column: "current_employers.company_headquarters_address",
//         value: "United States",
//       },
//       {
//         op: ".",
//         column: "past_employers.company_headquarters_address",
//         value: "United States",
//       },
//       {
//         op: ".",
//         column: "all_employers.company_headquarters_address",
//         value: "United States",
//       },
//     ],
//   },
//   limit: 10,
// };

// async function main() {
//   const response = await fetch(
//     "https://api.crustdata.com/screener/persondb/search/",
//     {
//       method: "POST",
//       headers: {
//         Authorization: `Token ${config.CRUSTDATA_API_TOKEN}`,
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify(request),
//     }
//   );

//   if (!response.ok) {
//     throw new Error(
//       `Crustdata API error: ${JSON.stringify(response, null, 2)}`
//     );
//   }

//   const data = await response.json();
//   return {
//     success: true as const,
//     data: data,
//     hasResults: data.results && data.results.length > 0,
//   } as CrustdataSuccessResponse;
// }
// main()
//   .then((result) => {
//     console.log(JSON.stringify(result, null, 2));
//   })
//   .catch((error) => {
//     console.error("Error:", error);
//   });
