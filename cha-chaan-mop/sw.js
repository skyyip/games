// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-10aa45da1002.js');self.addEventListener('install',()=>self.skipWaiting());