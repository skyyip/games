// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8ba8cb462feb.js');self.addEventListener('install',()=>self.skipWaiting());