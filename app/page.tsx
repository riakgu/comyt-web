"use client";

import { useState } from "react";
import { GitCommit, Copy, Check, Terminal, AlertCircle, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { CommitFormState, GenerateCommitResponse } from "@/lib/types";
import { generateCommit, ApiError } from "@/lib/api";

const initialState: CommitFormState = {
  diff: "",
  context: {
    status: "",
    log: "",
    notes: "",
  },
  options: {
    format: "conventional",
    language: "en",
    commit_strategy: "single",
    split_strategy: "auto",
    generate_git_command: true,
    include_body: false,
  },
};

export default function Home() {
  const [form, setForm] = useState<CommitFormState>(initialState);
  const [result, setResult] = useState<GenerateCommitResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showContext, setShowContext] = useState(false);
  const [showOptions, setShowOptions] = useState(true);

  const handleGenerate = async () => {
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const context = (form.context.status || form.context.log || form.context.notes)
        ? {
          status: form.context.status || undefined,
          log: form.context.log || undefined,
          notes: form.context.notes || undefined,
        }
        : undefined;

      const response = await generateCommit({
        diff: form.diff,
        context,
        options: form.options,
      });
      setResult(response);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl px-4 py-16">
        <header className="mb-8 text-center">
          <h1 className="mb-2 text-4xl font-bold">Comyt</h1>
          <p className="text-muted-foreground">
            AI-powered Git commit message generator
          </p>
        </header>

        <Card className="mb-6">
          <CardContent className="py-6">
            <div className="mb-6">
              <Label htmlFor="diff" className="mb-2 block">Git Diff</Label>
              <Textarea
                id="diff"
                value={form.diff}
                onChange={(e) => setForm({ ...form, diff: e.target.value })}
                placeholder="Paste your git diff here..."
                className="h-48 font-mono text-sm"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                Run <code className="rounded bg-muted px-1 py-0.5 font-mono">git diff &gt; diff.txt</code> or{" "}
                <code className="rounded bg-muted px-1 py-0.5 font-mono">git diff --staged &gt; diff.txt</code>
              </p>
            </div>

            <Collapsible open={showContext} onOpenChange={setShowContext} className="mb-6">
              <CollapsibleTrigger className="flex items-center gap-2 text-sm font-medium hover:text-muted-foreground">
                <ChevronDown className={`h-4 w-4 transition-transform ${showContext ? "rotate-180" : ""}`} />
                Additional Context
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4 space-y-4">
                <div>
                  <Label htmlFor="status" className="mb-2 block">Git Status</Label>
                  <Textarea
                    id="status"
                    value={form.context.status}
                    onChange={(e) => setForm({ ...form, context: { ...form.context, status: e.target.value } })}
                    placeholder="Paste your git status here..."
                    className="h-24 font-mono text-sm"
                  />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Run <code className="rounded bg-muted px-1 py-0.5 font-mono">git status --short &gt; status.txt</code>
                  </p>
                </div>
                <div>
                  <Label htmlFor="log" className="mb-2 block">Git Log</Label>
                  <Textarea
                    id="log"
                    value={form.context.log}
                    onChange={(e) => setForm({ ...form, context: { ...form.context, log: e.target.value } })}
                    placeholder="Paste your git log here..."
                    className="h-24 font-mono text-sm"
                  />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Run <code className="rounded bg-muted px-1 py-0.5 font-mono">git log --oneline -10 &gt; log.txt</code>
                  </p>
                </div>
                <div>
                  <Label htmlFor="notes" className="mb-2 block">Notes</Label>
                  <Textarea
                    id="notes"
                    value={form.context.notes}
                    onChange={(e) => setForm({ ...form, context: { ...form.context, notes: e.target.value } })}
                    placeholder="Any additional context for the AI..."
                    className="h-20 text-sm"
                  />
                </div>
              </CollapsibleContent>
            </Collapsible>

            <Collapsible open={showOptions} onOpenChange={setShowOptions} className="mb-6">
              <CollapsibleTrigger className="flex items-center gap-2 text-sm font-medium hover:text-muted-foreground">
                <ChevronDown className={`h-4 w-4 transition-transform ${showOptions ? "rotate-180" : ""}`} />
                Options
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4">
                <div className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-2">
                    <Label>Format</Label>
                    <Select value={form.options.format} onValueChange={(v) => setForm({ ...form, options: { ...form.options, format: v as "conventional" | "free" } })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="conventional">Conventional</SelectItem>
                        <SelectItem value="free">Free Form</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Language</Label>
                    <Select value={form.options.language} onValueChange={(v) => setForm({ ...form, options: { ...form.options, language: v as "en" | "id" } })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="id">Indonesian</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Commit Strategy</Label>
                    <Select value={form.options.commit_strategy} onValueChange={(v) => setForm({ ...form, options: { ...form.options, commit_strategy: v as "single" | "split" } })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="single">Single Commit</SelectItem>
                        <SelectItem value="split">Split Commits</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {form.options.commit_strategy === "split" && (
                    <div className="space-y-2">
                      <Label>Split Strategy</Label>
                      <Select value={form.options.split_strategy} onValueChange={(v) => setForm({ ...form, options: { ...form.options, split_strategy: v as "auto" | "by_file" | "by_type" } })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="auto">Auto</SelectItem>
                          <SelectItem value="by_file">By File</SelectItem>
                          <SelectItem value="by_type">By Type</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <Switch
                      id="git-command"
                      checked={form.options.generate_git_command}
                      onCheckedChange={(checked) => setForm({ ...form, options: { ...form.options, generate_git_command: checked } })}
                    />
                    <Label htmlFor="git-command">Generate Git Commands</Label>
                  </div>

                  <div className="flex items-center gap-3">
                    <Switch
                      id="include-body"
                      checked={form.options.include_body}
                      onCheckedChange={(checked) => setForm({ ...form, options: { ...form.options, include_body: checked } })}
                    />
                    <Label htmlFor="include-body">Include Body</Label>
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>

            <Button
              onClick={handleGenerate}
              disabled={!form.diff.trim() || loading}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Generating...
                </>
              ) : (
                <>
                  <GitCommit className="h-4 w-4" />
                  Generate Commit Message
                </>
              )}
            </Button>

            {error && (
              <div className="mt-4 rounded-md border border-destructive p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
                  <p className="text-sm text-destructive whitespace-pre-wrap">{error}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {result && result.data.mode === "single" && (() => {
          const singleData = result.data;
          return (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GitCommit className="h-5 w-5" />
                  Generated Commit
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="group relative rounded-lg border p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium">
                        {singleData.commit.type}
                      </span>
                      {singleData.commit.scope && (
                        <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium">
                          {singleData.commit.scope}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {Math.round(singleData.commit.confidence * 100)}% confidence
                    </span>
                  </div>
                  <div className="border-t pt-3">
                    <p className="font-mono text-sm">{singleData.commit.message}</p>
                    {singleData.commit.body && (
                      <p className="mt-3 text-sm text-muted-foreground whitespace-pre-wrap border-l-2 border-muted pl-3">
                        {singleData.commit.body}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => copyToClipboard(
                      singleData.commit.body
                        ? `${singleData.commit.message}\n\n${singleData.commit.body}`
                        : singleData.commit.message,
                      "message"
                    )}
                    className="absolute right-2 bottom-2 opacity-0 group-hover:opacity-100"
                  >
                    {copied === "message" ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>

                {singleData.git_commands && (
                  <div className="group relative rounded-lg border p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                      <Terminal className="h-4 w-4" />
                      Git Commands
                    </div>
                    <div className="space-y-1 font-mono text-sm">
                      {singleData.git_commands.map((cmd, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <span className="text-muted-foreground select-none">$</span>
                          {cmd}
                        </div>
                      ))}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => copyToClipboard(singleData.git_commands!.join("\n"), "commands")}
                      className="absolute right-2 top-2 opacity-0 group-hover:opacity-100"
                    >
                      {copied === "commands" ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })()}

        {result && result.data.mode === "split" && (
          <div className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <GitCommit className="h-5 w-5" />
              Generated Commits ({result.data.commits.length})
            </h2>
            {result.data.commits.map((item, index) => (
              <Card key={index}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">
                    Commit {index + 1}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Files: {item.files.join(", ")}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="group relative rounded-md border p-3 pr-12">
                    <div className="mb-1 flex items-center gap-2 text-xs">
                      <span className="rounded bg-primary/10 px-1.5 py-0.5 font-medium">
                        {item.commit.type}
                      </span>
                      {item.commit.scope && (
                        <span className="rounded bg-secondary px-1.5 py-0.5">
                          {item.commit.scope}
                        </span>
                      )}
                      <span className="text-muted-foreground">
                        {Math.round(item.commit.confidence * 100)}%
                      </span>
                    </div>
                    <p className="font-mono text-sm">{item.commit.message}</p>
                    {item.commit.body && (
                      <p className="mt-1 text-xs text-muted-foreground whitespace-pre-wrap">{item.commit.body}</p>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => copyToClipboard(item.commit.message, `msg-${index}`)}
                      className="absolute right-1 top-1 h-7 w-7 opacity-0 group-hover:opacity-100"
                    >
                      {copied === `msg-${index}` ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
                    </Button>
                  </div>

                  {item.git_commands && (
                    <div className="group relative mt-2 rounded-md border p-3">
                      <div className="mb-1 flex items-center gap-1 text-xs text-muted-foreground">
                        <Terminal className="h-3 w-3" />
                        Git Commands
                      </div>
                      <div className="space-y-0.5 font-mono text-sm">
                        {item.git_commands.map((cmd, i) => (
                          <div key={i}><span className="select-none">$ </span>{cmd}</div>
                        ))}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => copyToClipboard(item.git_commands!.join("\n"), `cmd-${index}`)}
                        className="absolute right-1 top-1 h-7 w-7 opacity-0 group-hover:opacity-100"
                      >
                        {copied === `cmd-${index}` ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}