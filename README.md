\# 🛒 Voice Shopping Assistant



A smart voice-enabled shopping assistant built with Python, Flask, HTML, CSS, and JavaScript.



\## 📌 Overview



Voice Shopping Assistant is a web-based application that helps users manage their shopping lists using voice commands.



Users can add, remove, update, and complete shopping items through an interactive web interface.



The application combines voice interaction, product search, shopping suggestions, REST APIs, and SQLite database management into one practical project.



\---

---

## 📸 Application Screenshots

### 🏠 Dashboard

![Voice Shopping Assistant Dashboard](screenshots/dashboard.png)

### 🛒 Shopping List

![Shopping List](screenshots/shopping-list.png)

### 🔎 Product Search

![Product Search](screenshots/product-search.png)

### 🎙️ Voice Interaction

![Voice Interaction](screenshots/voice-command.png)



\---

\## ✨ Features



\- 🎙️ Voice-based shopping commands

\- 🛍️ Shopping list management

\- ➕ Add shopping items

\- ➖ Remove shopping items

\- 🔢 Increase or decrease quantity

\- ✅ Mark items as completed

\- 🔎 Product search

\- 💡 Shopping suggestions

\- 📱 Responsive user interface

\- 🌐 REST API based backend

\- 💾 SQLite database

\- 🔔 Interactive notifications

\- 🎨 Clean light-theme interface

\- ⚡ Flask backend



\---



\## 🛠️ Technologies Used



\### Backend

\- Python

\- Flask

\- SQLite

\- REST APIs



\### Frontend

\- HTML5

\- CSS3

\- JavaScript

\- Web Speech API



\### Tools

\- Git

\- GitHub

\- Visual Studio Code

\- Python Virtual Environment



\---



\## 📂 Project Structure



```text

voice-shopping-assistant/

│

├── app.py

├── requirements.txt

├── .gitignore

├── README.md

│

├── data/

├── database/

│

├── static/

│   ├── css/

│   ├── js/

│   └── images/

│

├── templates/

│   └── index.html

│

└── venv/



\---



\## 🛠️ Technologies Used



\### Backend

\- Python

\- Flask

\- SQLite

\- REST APIs



\### Frontend

\- HTML5

\- CSS3

\- JavaScript

\- Web Speech API



\### Tools

\- Git

\- GitHub

\- Visual Studio Code

\- Python Virtual Environment



\---



\## 🎙️ Voice Interaction



The application supports browser-based speech recognition.



Users can control their shopping list using voice commands.



Example commands:



\- Add milk to my shopping list

\- Add 2 apples

\- Remove bread

\- Increase milk quantity

\- Decrease apple quantity

\- Mark milk as completed



\---



\## 🛍️ Shopping List



Users can:



\- Add items

\- Delete items

\- Change quantity

\- Mark items as completed

\- View shopping items

\- Track item status



\---



\## 🔎 Product Search



The application provides a product search interface.



Users can search for products and view available product information.



The product section can include:



\- Product name

\- Category

\- Price

\- Rating

\- Product information

\- Add-to-list functionality



\---



\## 💡 Shopping Suggestions



The application provides shopping suggestions to make list creation easier.



Suggested products can be quickly added to the shopping list.



\---



\## 🔌 REST API



The Flask backend provides APIs for communication between the frontend and backend.



Main operations include:



GET     → Retrieve items

POST    → Add items

PUT     → Update items

DELETE  → Remove items



JavaScript communicates with the Flask backend using HTTP requests.



\---



\## 💾 Database



The project uses SQLite for data storage.



SQLite is lightweight and does not require a separate database server.



The database can store:



\- Item name

\- Quantity

\- Category

\- Completion status

\- Product information



\---



\## 🎨 User Interface



The application uses a clean and modern light-theme interface.



The design focuses on:



\- Simplicity

\- Readability

\- Easy navigation

\- Clear buttons

\- Responsive layout

\- Visual feedback

\- Human-friendly interactions



\---



\## 📱 Responsive Design



The application is designed to work across different screen sizes.



It supports:



\- Desktop

\- Laptop

\- Tablet

\- Mobile devices



\---



\## 🔔 Notifications



The application provides feedback for important actions.



Examples:



\- Item added successfully

\- Item removed successfully

\- Quantity updated

\- Item marked as completed

\- Search completed



\---



\# ⚙️ Installation



\## 1. Clone the Repository



git clone https://github.com/iam-abhinavnarayan/voice-shopping-assistant.git



\## 2. Open the Project



cd voice-shopping-assistant



\## 3. Create Virtual Environment



python -m venv venv



\## 4. Activate Virtual Environment



\### Windows PowerShell



venv\\Scripts\\activate



\## 5. Install Dependencies



pip install -r requirements.txt



\## 6. Run the Application



python app.py



\## 7. Open in Browser



http://127.0.0.1:5000



\---



\## 📋 Requirements



You need:



\- Python 3.x

\- Flask

\- SQLite

\- Modern web browser

\- Git



Python dependencies are listed in:



requirements.txt



\---



\## 🔐 Git \& Security



The `.gitignore` file prevents unnecessary local files from being uploaded.



Examples:



venv/

.venv/

\_\_pycache\_\_/

\*.pyc

shopping.db

.env

.vscode/

.idea/



\---



\## 🚀 How It Works



User

&#x20; ↓

Voice or Text Input

&#x20; ↓

JavaScript

&#x20; ↓

Flask API

&#x20; ↓

Application Logic

&#x20; ↓

SQLite Database

&#x20; ↓

API Response

&#x20; ↓

Updated Interface



\---



\## 🎯 Project Objective



The main objective of this project is to build a practical shopping assistant that combines voice interaction with modern web development.



The project demonstrates how frontend technologies, backend APIs, speech recognition, and database systems can work together.



\---



\## 📈 Future Improvements



\- 🤖 AI-powered recommendations

\- 🛒 Online shopping integration

\- 🔐 User authentication

\- 👤 Personalized profiles

\- 💰 Price comparison

\- 🏪 Multiple store integration

\- ☁️ Cloud database

\- 🌍 Multilingual voice commands

\- 📊 Shopping analytics

\- 🔔 Smart reminders

\- 📱 Progressive Web App

\- 🧠 AI shopping assistant



\---



\## 🧠 Future AI Integration



A future version can integrate an AI/NLP model to understand natural language commands.



Example:



"Hey, I need five packets of milk and two dozen eggs."



The system could understand:



Milk → Quantity: 5

Eggs → Quantity: 24



and automatically add the items to the shopping list.



\---



\## 📊 Learning Outcomes



This project helped implement:



\- Flask web development

\- REST API development

\- Frontend and backend integration

\- JavaScript DOM manipulation

\- Voice recognition

\- SQLite database management

\- Responsive web design

\- Git and GitHub

\- Virtual environments

\- CRUD operations

\- API communication

\- Web application architecture



\---



\## 🌟 Why This Project?



Traditional shopping-list applications require users to manually type every item.



This project explores a more natural interaction method by allowing users to communicate with the application through voice.



It combines voice interaction, web development, backend APIs, and database management into one practical application.



\---



\## 👨‍💻 Author



\### Abhinav Narayan



B.Tech – Electronics and Communication Engineering



Areas of Interest:



\- Software Development

\- Artificial Intelligence

\- Backend Development

\- Web Development

\- Embedded Systems

\- Cybersecurity



\---



\## 📌 GitHub Repository



https://github.com/iam-abhinavnarayan/voice-shopping-assistant



\---



\## ⭐ Support



If you like this project, consider giving the repository a ⭐ on GitHub.



Feedback and suggestions are welcome.



\---



\## 📄 License



This project is created for educational, learning, and portfolio purposes.



\---



\# 🛒 Voice Shopping Assistant



\### Speak. Search. Add. Shop Smarter.

