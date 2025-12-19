all: install run

install:
	cd api && python3 -m venv venv && . venv/bin/activate && pip install -r requirements.txt
	cd web && npm install

run-api:
	cd api && . venv/bin/activate && uvicorn main:app --reload --port 8000

run-web:
	cd web && npm run dev

run:
	echo "Run 'make run-api' and 'make run-web' in separate terminals."
