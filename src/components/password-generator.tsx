"use client";

import { useState, useEffect, useCallback } from "react";
import { Copy, Check, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";

const UPPERCASE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE_CHARS = "abcdefghijklmnopqrstuvwxyz";
const NUMBER_CHARS = "0123456789";
const SPECIAL_CHARS = "!@#$%^&*()_+-=[]{}|;:'\",.<>/?";

type Strength = {
  value: number;
  label: "Weak" | "Medium" | "Strong" | "Very Strong";
  color: string;
  textColor: string;
};

export function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSpecial, setIncludeSpecial] = useState(false);
  const [password, setPassword] = useState("");
  const [strength, setStrength] = useState<Strength>({
    value: 0,
    label: "Weak",
    color: "bg-destructive",
    textColor: "text-destructive",
  });
  const [isCopied, setIsCopied] = useState(false);
  const { toast } = useToast();

  const calculateStrength = useCallback((): Strength => {
    const charTypes = [
      includeUppercase,
      includeLowercase,
      includeNumbers,
      includeSpecial,
    ].filter(Boolean).length;

    if (charTypes === 0) {
      return {
        value: 0,
        label: "Weak",
        color: "bg-muted",
        textColor: "text-muted-foreground",
      };
    }

    const normalizedLengthScore = Math.min(length, 24) * 2.5; // max 60
    const charTypeScore = charTypes * 10; // max 40
    const finalScore = Math.min(normalizedLengthScore + charTypeScore, 100);

    if (finalScore < 40)
      return {
        value: finalScore,
        label: "Weak",
        color: "bg-destructive",
        textColor: "text-destructive",
      };
    if (finalScore < 60)
      return {
        value: finalScore,
        label: "Medium",
        color: "bg-yellow-500",
        textColor: "text-yellow-500",
      };
    if (finalScore < 85)
      return {
        value: finalScore,
        label: "Strong",
        color: "bg-accent",
        textColor: "text-accent",
      };
    return {
      value: finalScore,
      label: "Very Strong",
      color: "bg-primary",
      textColor: "text-primary",
    };
  }, [
    length,
    includeUppercase,
    includeLowercase,
    includeNumbers,
    includeSpecial,
  ]);

  const generatePassword = useCallback(() => {
    const options = {
      length,
      includeUppercase,
      includeLowercase,
      includeNumbers,
      includeSpecial,
    };

    let charPool = "";
    let guaranteedChars: string[] = [];

    if (options.includeUppercase) {
      charPool += UPPERCASE_CHARS;
      guaranteedChars.push(
        UPPERCASE_CHARS[crypto.getRandomValues(new Uint32Array(1))[0] % UPPERCASE_CHARS.length]
      );
    }
    if (options.includeLowercase) {
      charPool += LOWERCASE_CHARS;
       guaranteedChars.push(
        LOWERCASE_CHARS[crypto.getRandomValues(new Uint32Array(1))[0] % LOWERCASE_CHARS.length]
      );
    }
    if (options.includeNumbers) {
      charPool += NUMBER_CHARS;
      guaranteedChars.push(
        NUMBER_CHARS[crypto.getRandomValues(new Uint32Array(1))[0] % NUMBER_CHARS.length]
      );
    }
    if (options.includeSpecial) {
      charPool += SPECIAL_CHARS;
      guaranteedChars.push(
        SPECIAL_CHARS[crypto.getRandomValues(new Uint32Array(1))[0] % SPECIAL_CHARS.length]
      );
    }

    if (charPool.length === 0) {
      setPassword("");
      return;
    }

    const remainingLength = options.length - guaranteedChars.length;
    let randomChars: string[] = [];
    if (remainingLength > 0) {
      const randomValues = new Uint32Array(remainingLength);
      crypto.getRandomValues(randomValues);
      for (let i = 0; i < remainingLength; i++) {
        randomChars.push(charPool[randomValues[i] % charPool.length]);
      }
    }
    
    let combinedChars = [...guaranteedChars, ...randomChars];
    
    // Fisher-Yates shuffle
    for (let i = combinedChars.length - 1; i > 0; i--) {
        const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
        [combinedChars[i], combinedChars[j]] = [combinedChars[j], combinedChars[i]];
    }

    setPassword(combinedChars.slice(0, options.length).join(""));
  }, [
    length,
    includeUppercase,
    includeLowercase,
    includeNumbers,
    includeSpecial,
  ]);

  useEffect(() => {
    generatePassword();
    setStrength(calculateStrength());
  }, [generatePassword, calculateStrength]);

  const handleCopy = () => {
    if (!password) {
      toast({
        title: "Nothing to copy",
        description: "Please generate a password first.",
        variant: "destructive"
      })
      return;
    };
    navigator.clipboard.writeText(password);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const CharOption = ({ id, checked, onCheckedChange, label }: { id: string, checked: boolean, onCheckedChange: (checked: boolean) => void, label: string }) => (
    <div className="flex items-center space-x-2">
      <Checkbox id={id} checked={checked} onCheckedChange={onCheckedChange} />
      <Label htmlFor={id} className="cursor-pointer">{label}</Label>
    </div>
  );

  return (
    <TooltipProvider>
      <Card className="w-full max-w-md mx-auto shadow-xl border-2 border-primary/10">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-4xl font-black text-primary">
            PassForge
          </CardTitle>
          <CardDescription>
            Craft strong, secure passwords to protect your digital life.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Input
                value={password}
                readOnly
                placeholder="Your password will appear here"
                className="font-code text-lg h-12 flex-grow"
                aria-label="Generated Password"
              />
              <Tooltip open={isCopied}>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="icon" className="h-12 w-12 shrink-0" onClick={handleCopy}>
                    {isCopied ? (
                      <Check className="text-green-500" />
                    ) : (
                      <Copy />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Copied!</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label htmlFor="length">Password Length</Label>
              <span className="font-bold text-lg text-primary">{length}</span>
            </div>
            <Slider
              id="length"
              min={8}
              max={64}
              step={1}
              value={[length]}
              onValueChange={(value) => setLength(value[0])}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CharOption id="uppercase" checked={includeUppercase} onCheckedChange={setIncludeUppercase} label="Uppercase (A-Z)" />
            <CharOption id="lowercase" checked={includeLowercase} onCheckedChange={setIncludeLowercase} label="Lowercase (a-z)" />
            <CharOption id="numbers" checked={includeNumbers} onCheckedChange={setIncludeNumbers} label="Numbers (0-9)" />
            <CharOption id="special" checked={includeSpecial} onCheckedChange={setIncludeSpecial} label="Special (!@#$)" />
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex justify-between items-center">
              <Label>Password Strength</Label>
              <p className={cn("text-sm font-medium transition-colors", strength.textColor)}>
                {strength.label}
              </p>
            </div>
            <div className="w-full bg-muted rounded-full h-2 relative overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-300 ease-in-out",
                  strength.color
                )}
                style={{ width: `${strength.value}%` }}
                aria-valuenow={strength.value}
                aria-valuemin={0}
                aria-valuemax={100}
                role="progressbar"
              />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full text-lg h-12" onClick={generatePassword}>
            <RefreshCw className="mr-2 h-5 w-5" />
            Generate New
          </Button>
        </CardFooter>
      </Card>
    </TooltipProvider>
  );
}
