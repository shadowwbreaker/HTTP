#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import os
import sys
import argparse
from pathlib import Path

# Папки и файлы, игнорируемые по умолчанию
DEFAULT_IGNORE = {
    '.git', '__pycache__', 'node_modules', 'venv', 'env', '.venv',
    '.idea', '.vscode', 'build', 'dist', '*.pyc', '.DS_Store'
}

def is_ignored(entry, ignore_set):
    """Проверяет, нужно ли игнорировать файл или папку."""
    name = entry.name
    if name in ignore_set:
        return True
    # Обработка шаблонов типа *.pyc
    if any(name.endswith(pattern[1:]) for pattern in ignore_set if pattern.startswith('*')):
        return True
    return False

def build_tree(start_path, ignore_set, prefix=''):
    """Рекурсивно строит дерево каталогов."""
    tree_lines = []
    try:
        entries = sorted(os.scandir(start_path), key=lambda e: (not e.is_dir(), e.name))
    except PermissionError:
        return [prefix + "??? (доступ запрещён)"]

    entries = [e for e in entries if not is_ignored(e, ignore_set)]

    for i, entry in enumerate(entries):
        is_last = (i == len(entries) - 1)
        connector = '└── ' if is_last else '├── '
        tree_lines.append(prefix + connector + entry.name)

        if entry.is_dir():
            extension = '    ' if is_last else '│   '
            sub_tree = build_tree(entry.path, ignore_set, prefix + extension)
            tree_lines.extend(sub_tree)
    return tree_lines

def read_file_content(filepath, encoding='utf-8', errors='replace', max_size=10*1024*1024):
    """
    Читает содержимое файла.
    errors='replace' заменяет нечитаемые символы на '?'.
    Если файл слишком большой, возвращает сообщение.
    """
    try:
        size = os.path.getsize(filepath)
        if size > max_size:
            return f"[Файл слишком большой ({size} байт), пропущен]\n"
        with open(filepath, 'r', encoding=encoding, errors=errors) as f:
            return f.read()
    except Exception as e:
        return f"[Ошибка чтения: {e}]\n"

def main():
    parser = argparse.ArgumentParser(description='Создаёт дамп проекта: структура + содержимое файлов')
    parser.add_argument('project_path', nargs='?', default='.',
                        help='Путь к проекту (по умолчанию текущая папка)')
    parser.add_argument('--output', '-o', default='project_dump.txt',
                        help='Имя выходного файла (по умолчанию project_dump.txt)')
    parser.add_argument('--ignore', '-i', action='append', default=[],
                        help='Добавить шаблон для игнорирования (можно несколько)')
    parser.add_argument('--encoding', '-e', default='utf-8',
                        help='Кодировка для чтения файлов (по умолчанию utf-8)')
    parser.add_argument('--max-size', '-m', type=int, default=10*1024*1024,
                        help='Максимальный размер файла в байтах (по умолчанию 10 МБ)')
    args = parser.parse_args()

    ignore_set = DEFAULT_IGNORE.copy()
    for pattern in args.ignore:
        ignore_set.add(pattern)

    root = Path(args.project_path).resolve()
    if not root.exists() or not root.is_dir():
        print(f"Ошибка: {root} не является папкой или не существует.")
        sys.exit(1)

    print(f"Сканируем {root}...")

    # Сбор структуры
    tree_lines = ['.']
    tree_lines.extend(build_tree(root, ignore_set))

    # Сбор всех файлов (кроме игнорируемых)
    file_list = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if not is_ignored(Path(d), ignore_set)]
        for f in filenames:
            full_path = os.path.join(dirpath, f)
            if is_ignored(Path(f), ignore_set):
                continue
            file_list.append(full_path)

    # Запись в выходной файл
    with open(args.output, 'w', encoding='utf-8') as out:
        out.write("===== СТРУКТУРА ПРОЕКТА =====\n")
        out.write("\n".join(tree_lines))
        out.write("\n\n===== СОДЕРЖИМОЕ ФАЙЛОВ =====\n\n")

        for filepath in file_list:
            rel_path = os.path.relpath(filepath, root)
            out.write(f"\n\n=== {rel_path} ===\n")
            content = read_file_content(filepath, encoding=args.encoding, errors='replace', max_size=args.max_size)
            out.write(content)
            if not content.endswith('\n'):
                out.write('\n')

    print(f"Готово! Результат сохранён в {args.output}")
    print(f"Обработано файлов: {len(file_list)}")

if __name__ == '__main__':
    main()