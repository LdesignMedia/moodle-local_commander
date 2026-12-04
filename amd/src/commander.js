// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

import Log from 'core/log';
import {uFuzzy} from 'local_commander/ufuzzy';

const DEFAULT_RESULTS = 8;
const MAX_RESULTS = 50;
const getString = (key, value) => M.util.get_string(key, 'local_commander', value);

/**
 * Tag names that always represent a text-entry context where the trigger key
 * must reach the field instead of opening Commander.
 *
 * IFRAME is included because rich text editors (TinyMCE, Atto) host their
 * editable body inside an <iframe>. When focus is in that iframe the keydown
 * bubbles to the top window with the <iframe> element as its target, so it must
 * be treated as editable regardless of its class (the class differs per editor:
 * TinyMCE uses `.tox-edit-area__iframe`, Atto a plain iframe, etc.).
 */
const EDITABLE_TAGS = ['INPUT', 'SELECT', 'TEXTAREA', 'IFRAME'];

/**
 * Test whether a single element represents an editable / text-entry context:
 * an editable tag (see EDITABLE_TAGS, which includes IFRAME for rich text
 * editors), a contentEditable element, or an element inside a TinyMCE dialog /
 * edit area.
 *
 * @param {Element|null} el
 * @returns {boolean}
 */
function isEditableElement(el) {
    if (!el || !el.tagName) {
        return false;
    }
    if (EDITABLE_TAGS.includes(el.tagName.toUpperCase())) {
        return true;
    }
    if (el.isContentEditable) {
        return true;
    }
    // TinyMCE dialogs (e.g. View -> Source code) and edit areas. The source
    // textarea and the editor body live inside these containers; typing there
    // must never trigger Commander.
    if (typeof el.closest === 'function' && el.closest('.tox-dialog, .tox-edit-area, .tox-tinymce')) {
        return true;
    }
    return false;
}

/**
 * Decide whether the current keydown is happening inside an editable context,
 * in which case Commander must not steal the key.
 *
 * Both the event target and document.activeElement are checked: when focus is
 * inside an editor iframe the event target is the <iframe> element, while
 * document.activeElement is the focused iframe host too, so covering both is
 * the most reliable signal available from the top document.
 *
 * @param {KeyboardEvent} e
 * @returns {boolean}
 */
function isEditableContext(e) {
    return isEditableElement(e.target) || isEditableElement(document.activeElement);
}

/**
 * Options we can set from AMD.
 */
const commanderAppOptions = {
    courseid: '',
    keys: [],
};

/**
 * Normalize keys into an array of integers.
 * Accepts array, comma-separated string, or number.
 * @param {Array|string|number} keys
 * @returns {number[]}
 */
function normalizeKeys(keys) {
    if (Array.isArray(keys)) {
        return keys.map((k) => parseInt(k, 10)).filter((n) => Number.isFinite(n));
    }
    if (typeof keys === 'number') {
        return [keys];
    }
    if (typeof keys === 'string') {
        return keys
            .split(',')
            .map((k) => parseInt(k, 10))
            .filter((n) => Number.isFinite(n));
    }
    return [];
}

/**
 * Set options based on provided parameters.
 * @param {object} options
 */
function setOptions(options) {
    Object.keys(commanderAppOptions).forEach((key) => {
        if (options.hasOwnProperty(key)) {
            commanderAppOptions[key] = key === 'keys' ? normalizeKeys(options[key]) : options[key];
        }
    });
}

/**
 * Collect destinations and preserve the path through their navigation sections.
 *
 * @param {Object} node
 * @param {string[]} parents
 * @returns {Object[]}
 */
function destinations(node, parents = []) {
    if (!node?.name) {
        return [];
    }

    const items = [];
    if (node.link && node.link !== '#') {
        items.push({title: node.name, path: parents.join(' → '), url: node.link});
    }
    for (const child of node.children ?? []) {
        items.push(...destinations(child, [...parents, node.name]));
    }
    return items;
}

/**
 * Render a result label with matches marked as plain text.
 *
 * @param {string} text
 * @param {string} className
 * @param {number[]} ranges
 * @param {number} offset
 * @returns {HTMLElement}
 */
function resultLabel(text, className, ranges, offset = 0) {
    const label = document.createElement('span');
    label.className = className;

    const localRanges = [];
    for (let index = 0; index < ranges.length; index += 2) {
        const start = Math.max(0, ranges[index] - offset);
        const end = Math.min(text.length, ranges[index + 1] - offset);
        if (start < end) {
            localRanges.push(start, end);
        }
    }

    if (!localRanges.length) {
        label.textContent = text;
        return label;
    }

    uFuzzy.highlight(text, localRanges, (part, matched) => {
        if (!matched) {
            return document.createTextNode(part);
        }
        const mark = document.createElement('mark');
        mark.textContent = part;
        return mark;
    }, label, (element, child) => element.append(child));
    return label;
}

/**
 * Insert the launcher and initialise the command dialog.
 *
 * @param {Object} params
 */
function init(params) {
    setOptions(params);

    const launcher = document.createElement('button');
    launcher.type = 'button';
    launcher.className = 'btn btn-outline-primary local-commander-launcher';
    launcher.textContent = getString('js:open');
    launcher.setAttribute('aria-haspopup', 'dialog');
    launcher.setAttribute('aria-controls', 'local_commander_modal');
    const userMenu = document.querySelector('#usernavigation .usermenu');
    if (userMenu) {
        userMenu.before(launcher);
    } else {
        launcher.classList.add('local-commander-launcher-fixed');
        document.body.append(launcher);
    }

    const dialog = document.createElement('dialog');
    dialog.id = 'local_commander_modal';
    dialog.setAttribute('aria-labelledby', 'local_commander_header');
    dialog.innerHTML = `
        <div class="local-commander-panel">
            <div class="local-commander-header">
                <h2 id="local_commander_header"></h2>
                <button type="button" class="btn local-commander-close"><span aria-hidden="true">×</span></button>
            </div>
            <input id="local_commander_command" name="local_commander_command" type="search"
                class="form-control" aria-controls="local_commander_results" autocomplete="off" spellcheck="false">
            <p class="local-commander-status" role="status"></p>
            <button type="button" class="btn btn-link local-commander-retry" hidden></button>
            <ul id="local_commander_results" role="listbox" hidden></ul>
            <div class="local-commander-hints">
                <span><kbd>↑</kbd> <kbd>↓</kbd> <span class="local-commander-move"></span></span>
                <span><kbd>↵</kbd> <span class="local-commander-enter"></span></span>
                <span><kbd>Esc</kbd> <span class="local-commander-dismiss"></span></span>
            </div>
        </div>
    `;
    document.body.append(dialog);

    const input = dialog.querySelector('input');
    const close = dialog.querySelector('.local-commander-close');
    const status = dialog.querySelector('[role="status"]');
    const list = dialog.querySelector('[role="listbox"]');
    const retry = dialog.querySelector('.local-commander-retry');
    dialog.querySelector('h2').textContent = getString('js:header');
    input.placeholder = getString('js:command_placeholder');
    input.setAttribute('aria-label', getString('js:search'));
    close.setAttribute('aria-label', getString('js:close'));
    list.setAttribute('aria-label', getString('js:results'));
    retry.textContent = getString('js:retry');
    dialog.querySelector('.local-commander-move').textContent = getString('js:navigate');
    dialog.querySelector('.local-commander-enter').textContent = getString('js:select');
    dialog.querySelector('.local-commander-dismiss').textContent = getString('js:close');

    const fuzzy = new uFuzzy();
    let menu = null;
    let haystack = [];
    let request = null;
    let returnFocus;
    let active = -1;

    const select = (index, scroll = false) => {
        if (active >= 0) {
            list.children[active].firstElementChild.setAttribute('aria-selected', 'false');
        }
        active = index;
        if (index < 0) {
            input.removeAttribute('aria-activedescendant');
            return;
        }

        const row = list.children[index].firstElementChild;
        row.setAttribute('aria-selected', 'true');
        input.setAttribute('aria-activedescendant', row.id);
        if (scroll) {
            row.scrollIntoView({block: 'nearest'});
        }
    };

    const showResults = () => {
        select(-1);
        list.replaceChildren();
        retry.hidden = true;
        const query = input.value.trim();
        list.hidden = true;
        if (menu === null) {
            status.textContent = getString('js:loading');
            return;
        }

        let matches;
        if (query) {
            const indices = fuzzy.filter(haystack, query) ?? [];
            matches = [];
            if (indices.length) {
                const info = fuzzy.info(indices, haystack, query);
                matches = fuzzy.sort(info, haystack, query).map(index => ({index: info.idx[index], ranges: info.ranges[index]}));
            }
        } else {
            matches = menu.slice(0, DEFAULT_RESULTS).map((item, index) => ({index, ranges: []}));
        }

        if (!matches.length) {
            status.textContent = getString(query ? 'js:noresults' : 'js:nodestinations');
            return;
        }

        const results = document.createDocumentFragment();
        matches.slice(0, MAX_RESULTS).forEach(({index, ranges}) => {
            const item = menu[index];
            const li = document.createElement('li');
            li.setAttribute('role', 'presentation');
            const link = document.createElement('a');
            link.id = `local_commander_result_${index}`;
            link.href = item.url;
            link.tabIndex = -1;
            link.setAttribute('role', 'option');
            link.setAttribute('aria-selected', 'false');

            link.append(resultLabel(item.title, 'local-commander-title', ranges));
            if (item.path) {
                const path = resultLabel(item.path, 'local-commander-path', ranges, item.title.length + 1);
                path.title = item.path;
                link.append(path);
            }

            li.append(link);
            results.append(li);
        });
        list.append(results);
        list.scrollTop = 0;
        list.hidden = false;
        status.textContent = getString(!query ? 'js:suggested' :
            (matches.length > MAX_RESULTS ? 'js:morematches' : 'js:matchcount'), matches.length);
        select(0);
    };

    const loadMenu = async() => {
        try {
            const response = await fetch(`${M.cfg.wwwroot}/local/commander/ajax.php?courseid=${commanderAppOptions.courseid}`, {
                credentials: 'same-origin',
            });
            if (!response.ok) {
                throw new Error(`Commander menu request failed (${response.status})`);
            }
            const data = await response.json();
            menu = [...destinations(data.courseadmin), ...destinations(data.admin)];
            haystack = menu.map(item => `${item.title} ${item.path}`);
            showResults();
        } catch (error) {
            Log.error(error);
            status.textContent = getString('js:loaderror');
            retry.hidden = false;
        } finally {
            request = null;
        }
    };

    const open = () => {
        if (dialog.open) {
            return;
        }
        returnFocus = document.activeElement;
        input.value = '';
        showResults();
        dialog.showModal();
        input.focus();
        if (menu === null && request === null) {
            request = loadMenu();
        }
    };

    launcher.addEventListener('click', open);
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
    dialog.addEventListener('close', () => {
        if (returnFocus?.isConnected && returnFocus !== document.body) {
            returnFocus.focus();
        } else {
            launcher.focus();
        }
    });
    retry.addEventListener('click', () => {
        if (request === null) {
            showResults();
            input.focus();
            request = loadMenu();
        }
    });
    input.addEventListener('input', () => {
        if (menu !== null) {
            showResults();
        }
    });

    input.addEventListener('keydown', event => {
        if (event.isComposing || active < 0) {
            return;
        }
        if (event.key === 'Enter') {
            event.preventDefault();
            list.children[active].firstElementChild.click();
        } else if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
            event.preventDefault();
            const next = active + (event.key === 'ArrowDown' ? 1 : -1);
            select(Math.min(Math.max(0, next), list.children.length - 1), true);
        }
    });

    dialog.addEventListener('keydown', event => {
        if (event.isComposing) {
            return;
        }
        // Some browsers handle Escape on a search input before dismissing the dialog.
        if (event.key === 'Escape') {
            event.preventDefault();
            dialog.close();
            return;
        }
        if (event.key !== 'Tab') {
            return;
        }
        const first = close;
        const last = retry.hidden ? input : retry;
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });

    window.addEventListener('keydown', event => {
        if (!dialog.open && !event.defaultPrevented && !event.isComposing &&
                commanderAppOptions.keys.includes(event.keyCode) && !isEditableContext(event)) {
            event.preventDefault();
            open();
        }
    });
}

export default {init};
