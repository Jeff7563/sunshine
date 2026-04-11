<?php
/* Custom phpMyAdmin configuration */

// Disable CSP (Content Security Policy) strict mode
$cfg['CSPAllow'] = ['any'];

// Allow any host
$cfg['AllowArbitraryServer'] = true;

// Increase upload limits
$cfg['UploadDir'] = '';
$cfg['SaveDir'] = '';
$cfg['MaxRows'] = 100;

// Trusted proxies (for Docker)
$cfg['TrustedProxies'] = ['0.0.0.0/0'];

// Disable check for newer version
$cfg['VersionCheck'] = false;

// Send error reports to none
$cfg['SendErrorReports'] = 'never';
