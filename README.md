# Karnataka Saferoute Compass

Build a complete, modern, responsive web application titled:

Advanced Road Accident Risk Prediction and Safer Route Recommendation System

PROJECT OBJECTIVE:

Develop an intelligent road safety application that predicts accident risk levels for different road locations and recommends safer routes to users.

TECHNOLOGY:

- Frontend: React.js

- Backend: Python FastAPI (if supported)

- Database: Use a suitable database or sample dataset.

- Maps: OpenStreetMap with Leaflet.

- Charts: Recharts.

DESIGN:

Create a professional, modern dashboard with a dark navy blue and white theme, attractive cards, interactive maps, graphs and smooth navigation.

MODULE 1: HOME PAGE

- Project title and description.

- Get Started button.

- Accident prevention awareness.

- Navigation menu.

MODULE 2: USER DASHBOARD

Display:

- Total accident records.

- High-risk locations.

- Medium-risk locations.

- Low-risk locations.

- Accident trend graph.

- Road safety statistics.

MODULE 3: ACCIDENT RISK PREDICTION

Provide an input form with:

- Location

- Latitude and longitude

- Road type

- Weather conditions

- Traffic density

- Time of day

- Road surface condition

- Speed limit

When the user submits the information, calculate an accident risk score and classify it into:

- Low Risk

- Medium Risk

- High Risk

Show the risk score, risk category and safety recommendations.

MODULE 4: INTERACTIVE ACCIDENT RISK MAP

- Display an interactive map.

- Show accident-prone locations using coloured markers.

- Red for high risk.

- Orange for medium risk.

- Green for low risk.

- Allow users to select locations and view their risk information.

MODULE 5: SAFER ROUTE RECOMMENDATION

Allow users to enter:

- Starting location

- Destination

Display alternative routes on the map.

Compare routes based on:

- Predicted accident risk

- Route distance

- Estimated travel time

Recommend the route with the lowest estimated accident risk while considering distance and travel time.

MODULE 6: ANALYTICS

Display:

- Accident trends by month.

- Accidents by weather conditions.

- Accidents by time of day.

- High-risk road locations.

- Risk distribution using pie and bar charts.

MODULE 7: ADMIN DASHBOARD

Allow administrators to view accident records, locations, risk classifications and analytics.

IMPORTANT FUNCTIONAL REQUIREMENTS:

- All buttons and forms must work.

- Include realistic sample accident data for demonstration.

- Use a functioning interactive map.

- Make route selection interactive.

- Include sample locations from Karnataka, India.

- Make the application mobile responsive.

- Add a professional loading screen and clear error messages.

MACHINE LEARNING:

Create a modular accident risk prediction component. If a trained ML model is not available, use a clearly labelled demonstration scoring algorithm with sample data. Do not claim that simulated predictions are real ML predictions.

IMPORTANT:

Build the actual working application, not just a static UI or landing page. Connect all modules and provide a complete end-to-end demonstration workflow.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://karnataka-saferoute-compass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a47b0a6a-5bf6-52b6-9296-95979e412150).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
