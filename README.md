## Moodle - local commander plugin
Commander is a command dialog inspired by PhpStorm `Action` and `oh-my-zsh`. It will make navigation faster in Moodle. 

The plugin will list all navigation items in a list. This list is searchable. You can use the arrow keys for navigation.

<img src="https://user-images.githubusercontent.com/995760/216366924-b50cd811-a3ab-4300-b9e8-1ec2a5adcaff.png" alt="Screenshot" style="width: 500px;"/>

## Author
<img src="https://ldesignmedia.nl/themes/ldesignmedia/assets/images/logo/logo.svg" alt="ldesignmedia" height="70px">

* Luuk Verhoeven :: [Ldesign Media](https://ldesignmedia.nl/) - [luuk@ldesignmedia.nl](luuk@ldesignmedia.nl)
* Min. required: Moodle 3.9.x
* Supports PHP: 7.4+

![Moodle39](https://img.shields.io/badge/moodle-3.9-brightgreen.svg?logo=moodle)
![Moodle310](https://img.shields.io/badge/moodle-3.10-brightgreen.svg?logo=moodle)
![Moodle311](https://img.shields.io/badge/moodle-3.11-brightgreen.svg?logo=moodle)
![Moodle40](https://img.shields.io/badge/moodle-4.0-brightgreen.svg?logo=moodle)
![Moodle41](https://img.shields.io/badge/moodle-4.1-brightgreen.svg?logo=moodle)
![Moodle42](https://img.shields.io/badge/moodle-4.2-brightgreen.svg?logo=moodle)
![Moodle43](https://img.shields.io/badge/moodle-4.3-brightgreen.svg?logo=moodle)
![Moodle44](https://img.shields.io/badge/moodle-4.4-brightgreen.svg?logo=moodle)
![Moodle45](https://img.shields.io/badge/moodle-4.5-brightgreen.svg?logo=moodle)
![Moodle50](https://img.shields.io/badge/moodle-5.0-brightgreen.svg?logo=moodle)
![Moodle51](https://img.shields.io/badge/moodle-5.1-brightgreen.svg?logo=moodle)
![Moodle52](https://img.shields.io/badge/moodle-5.2-brightgreen.svg?logo=moodle)
![Moodle53](https://img.shields.io/badge/moodle-5.3-brightgreen.svg?logo=moodle)

![PHP7.4](https://img.shields.io/badge/PHP-7.4-purple.svg?logo=php)
![PHP8.0](https://img.shields.io/badge/PHP-8.0-purple.svg?logo=php)
![PHP8.1](https://img.shields.io/badge/PHP-8.1-purple.svg?logo=php)
![PHP8.2](https://img.shields.io/badge/PHP-8.2-purple.svg?logo=php)
![PHP8.3](https://img.shields.io/badge/PHP-8.3-purple.svg?logo=php)
![PHP8.4](https://img.shields.io/badge/PHP-8.4-purple.svg?logo=php)

![Privacy-friendly](https://img.shields.io/badge/Privacy-friendly-brightgreen.svg)

## Description

Select **Quick navigation** or press the backtick key to open Commander. Type a page or setting name, then select a result or use the arrow keys and press Enter. Press Esc or select **Close** to return to the page.

## List of features
- Quick navigation by pressing **`** (backtick) or custom configured key(s)
- Support for multiple trigger keys (e.g., both ` and j)
- Configurable trigger keyboard key(s)
- Available for 'manager', 'coursecreator', 'editingteacher' ,'teacher'
- Navigate ⬆ / ⬇ keyboard
- Open active item with keyboard ↵
- ESC keyboard close modal
- Fast fuzzy search powered by uFuzzy
- Modern ES6+ JavaScript with AMD modules
- OS darkmode support

## Installation
1.  Copy this plugin to the `local/commander` folder on the server
2.  Login as administrator
3.  Go to Site Administrator > Notification
4.  Install the plugin
5.  Configure the settings:
    - Set trigger key(s) (default: 192 for backtick)
    - Multiple keys can be configured (comma-separated keycodes), and they can all be used; it is not a combination.

## Security

If you discover any security vulnerabilities, please send an e-mail to Avetica via contact@ldesignmedia.nl

## License

The GNU GENERAL PUBLIC LICENSE. Please see [License File](LICENSE) for more information.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for detailed version history.

## Contributing

Contributions are welcome and will be fully credited. We accept contributions via Pull Requests on GitHub.
