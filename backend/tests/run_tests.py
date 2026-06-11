"""Script para executar todos os testes."""
import sys
import subprocess


def main():
    """Executa testes baseado nos argumentos."""
    if len(sys.argv) < 2:
        # Executa todos os testes
        print("Executando todos os testes...")
        subprocess.run([
            sys.executable, "-m", "pytest",
            "-v", "--tb=short"
        ])
        return

    arg = sys.argv[1]

    if arg == "unit":
        print("Executando testes de módulo...")
        subprocess.run([
            sys.executable, "-m", "pytest",
            "-v", "--tb=short", "-m", "unit"
        ])
    elif arg == "integration":
        print("Executando testes de integração...")
        subprocess.run([
            sys.executable, "-m", "pytest",
            "-v", "--tb=short", "-m", "integration"
        ])
    elif arg == "regression":
        print("Executando testes de regressão...")
        subprocess.run([
            sys.executable, "-m", "pytest",
            "-v", "--tb=short", "-m", "regression"
        ])
    elif arg == "auth":
        print("Executando testes de autenticação...")
        subprocess.run([
            sys.executable, "-m", "pytest",
            "-v", "--tb=short",
            "tests/integration/test_auth.py"
        ])
    elif arg == "fast":
        print("Executando testes rápidos...")
        subprocess.run([
            sys.executable, "-m", "pytest",
            "-v", "--tb=short", "-m", "unit", "-m", "not slow"
        ])
    elif arg == "coverage":
        print("Executando com coverage...")
        subprocess.run([
            sys.executable, "-m", "pytest",
            "-v", "--cov=app", "--cov-report=html",
            "--cov-report=term-missing"
        ])
    else:
        print(f"Comando não reconhecido: {arg}")
        print("Usage: python run_tests.py [unit|integration|regression|auth|fast|coverage]")


if __name__ == "__main__":
    main()