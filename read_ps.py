import json

try:
    with open('pagespeed_mobile.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    score = data['lighthouseResult']['categories']['performance']['score'] * 100
    audits = data['lighthouseResult']['audits']
    
    print(f"\nOverall Mobile Performance Score: {score}")
    print("\n--- Core Web Vitals ---")
    metrics = ['first-contentful-paint', 'speed-index', 'largest-contentful-paint', 'interactive', 'total-blocking-time', 'cumulative-layout-shift']
    for m in metrics:
        if m in audits:
            print(f"{audits[m]['title']}: {audits[m]['displayValue']}")
            
    print("\n--- Top Opportunities ---")
    oops = [a for a in audits.values() if a.get('details', {}).get('type') == 'opportunity']
    sorted_oops = sorted(oops, key=lambda x: x.get('details', {}).get('overallSavingsMs', 0), reverse=True)[:5]
    for o in sorted_oops:
        savings = o.get('details', {}).get('overallSavingsMs', 0)
        print(f"{o['title']}: Saves ~{round(savings)}ms")
except Exception as e:
    print(f"Error reading JSON: {e}")
