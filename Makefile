.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara534 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara534 demo

grafico:
	./bin/ara534 grafico assets/grafico.svg

serve:
	./bin/ara534 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara534 grafico /tmp/ara534-grafico-check.svg
	diff assets/grafico.svg /tmp/ara534-grafico-check.svg
	./bin/ara534 demo > /dev/null

clean:
	rm -rf node_modules dist
