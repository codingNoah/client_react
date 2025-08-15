export const documentTypesWithFiles = [
    {
      type: "Executed Contract",
      files: [{ name: "Signed_Purchase_Agreement_123MainSt.pdf", id: "1", uploadDate: "2024-01-15" }],
    },
    {
      type: "Additional Contract",
      files: [{ name: "Addendum_Agreement_Unit12b.pdf", id: "2", uploadDate: "2024-01-14" }],
    },
    { type: "Additional Liens", files: [{ name: "Lien_Notice_00123MainSt.pdf", id: "3", uploadDate: "2024-01-13" }] },
    { type: "Amendments", files: [{ name: "Contract_Amendment_04_456OakAve.pdf", id: "4", uploadDate: "2024-01-12" }] },
    { type: "Insurance", files: [] },
    { type: "Addendums", files: [{ name: "HOA_Addendum_456OakAve.pdf", id: "5", uploadDate: "2024-01-11" }] },
    { type: "HOA and CC&R", files: [] },
    { type: "JV Agreement", files: [] },
    {
      type: "Seller Disclosures",
      files: [{ name: "Seller_Disclosure_Statement_123MainSt.pdf", id: "6", uploadDate: "2024-01-10" }],
    },
    {
      type: "Inspection Report",
      files: [{ name: "Home_Inspection_Report_07-15-2025.pdf", id: "7", uploadDate: "2024-01-09" }],
    },
    {
      type: "Non-Disclosure Agreement",
      files: [{ name: "NDA_BuyerSeller_456OakAve.pdf", id: "8", uploadDate: "2024-01-08" }],
    },
    { type: "County Tax Statement", files: [] },
    { type: "Solar", files: [{ name: "Confidentiality_Agreement_ABC_Homes.pdf", id: "9", uploadDate: "2024-01-07" }] },
    { type: "Profit & Loss (P&L)", files: [] },
    {
      type: "End Buyer EMD Receipt",
      files: [{ name: "EMD_Receipt_EndBuyer_ABC_Capital.pdf", id: "10", uploadDate: "2024-01-06" }],
    },
  ]

export const demographicData = {
    "age_data": [
        {
            "age": "0-4",
            "female": 413,
            "male": 285
        },
        {
            "age": "5-9",
            "female": 695,
            "male": 337
        },
        {
            "age": "10-14",
            "female": 433,
            "male": 517
        },
        {
            "age": "15-19",
            "female": 739,
            "male": 689
        },
        {
            "age": "20-24",
            "female": 1209,
            "male": 1164
        },
        {
            "age": "25-29",
            "female": 841,
            "male": 899
        },
        {
            "age": "30-34",
            "female": 919,
            "male": 868
        },
        {
            "age": "35-39",
            "female": 684,
            "male": 695
        },
        {
            "age": "40-44",
            "female": 440,
            "male": 534
        },
        {
            "age": "45-49",
            "female": 286,
            "male": 308
        },
        {
            "age": "50-54",
            "female": 413,
            "male": 266
        },
        {
            "age": "55-59",
            "female": 392,
            "male": 401
        },
        {
            "age": "60-64",
            "female": 368,
            "male": 422
        },
        {
            "age": "65-69",
            "female": 449,
            "male": 315
        },
        {
            "age": "70-74",
            "female": 318,
            "male": 200
        },
        {
            "age": "75-79",
            "female": 177,
            "male": 45
        }
    ],
    "economic_data": {
        "income": {
            "distribution": {
                "25-50k": 25.9,
                "50-100k": 30.2,
                "<25k": 24.4,
                ">100k": 19.5
            },
            "median_household": 59710,
            "per_capita": 37968
        },
        "unemployment": {
            "labor_force": 9818,
            "rate": 4.87,
            "unemployed": 478
        }
    },
    "education_data": {
        "bachelors_plus": null,
        "high_school_plus": null
    },
    "female_population": 8964,
    "gender_data": {
        "female": 52.7,
        "male": 47.3
    },
    "housing_data": {
        "costs": {
            "median_home_percentage_increase": 5.212014134275619,
            "median_home_value": 238200,
            "median_rent": 1155,
            "median_rent_percentage_increase": 3.494623655913978,
            "owner_cost_burden": 20.4,
            "renter_cost_burden": 50.5
        },
        "stock": {
            "median_year_built": 1938,
            "owner_occupied": 49.6,
            "renter_occupied": 50.4,
            "total_units": 8655,
            "vacancy_rate": 12.6
        }
    },
    "male_population": 8055,
    "mobility_data": {
        "commute": {
            "average_minutes": 134945,
            "mode_share": {
                "bicycle": 0.3,
                "carpool": 4.2,
                "drive_alone": 71.3,
                "public_transit": 3.1,
                "walk": 3.7,
                "wfh": 16.7
            }
        },
        "migration": {
            "annual_churn_rate": 24.4,
            "in_migration": {
                "abroad": 1.1,
                "other_county": 14.8,
                "other_state": 30.6,
                "same_county": 53.5
            }
        }
    },
    "population_trends": {
        "acceleration": [
            null,
            null,
            4.54,
            2.69,
            -3.17,
            2.17,
            0.69,
            -0.93,
            -5.81,
            8.64,
            -6.07,
            1.88,
            -4.57
        ],
        "growth_rate": [
            null,
            -3.42,
            1.12,
            3.81,
            0.64,
            2.81,
            3.5,
            2.57,
            -3.24,
            5.4,
            -0.67,
            1.21,
            -3.36
        ],
        "population": [
            15423,
            14896,
            15063,
            15637,
            15737,
            16179,
            16745,
            17176,
            16619,
            17517,
            17400,
            17610,
            17019
        ],
        "years": [
            "2011",
            "2012",
            "2013",
            "2014",
            "2015",
            "2016",
            "2017",
            "2018",
            "2019",
            "2020",
            "2021",
            "2022",
            "2023"
        ]
    },
    "race_data": [
        {
            "percentage": 51.69,
            "population": 8797,
            "race": "White"
        },
        {
            "percentage": 34.63,
            "population": 5893,
            "race": "Black or African American"
        },
        {
            "percentage": 0.34,
            "population": 57,
            "race": "Native American"
        },
        {
            "percentage": 2.05,
            "population": 348,
            "race": "Asian"
        },
        {
            "percentage": 0.0,
            "population": 0,
            "race": "Native Hawaiian or Pacific Islander"
        },
        {
            "percentage": 1.57,
            "population": 267,
            "race": "Other race"
        },
        {
            "percentage": 9.72,
            "population": 1654,
            "race": "Two or more races"
        },
        {
            "percentage": 9.21,
            "population": 1567,
            "race": "Hispanic or Latino"
        }
    ],
    "total_population": 17019
};